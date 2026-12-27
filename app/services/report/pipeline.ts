import { storagePath } from '../../utils/files';
import { randomInt, randomUUID } from 'crypto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { AdminFinancialInput, ReportData, YearData, SectionData } from './types';
import { buildRows, computeProfitability, computeTrends, fixSequentialYears, num, parseDelayMonths, workingCapitalText } from './compute';
import { extractOwnerSalary, extractPnl, writeNarrative } from './claude';
import { normalizeSections, toWhatsAppChatId } from './normalize';
import { renderReportPdf } from './ReportPdf';
import { sendReportByWhatsApp } from './whatsapp';
import { sendReportEmail } from './mail';

const BUCKET = 'assessment-files';
const DAY = 24 * 60 * 60;

/** The bucket is private: turns a stored file URL into one that works for a limited time. */
async function signed(url: string, seconds: number): Promise<string> {
  const path = storagePath(url);
  if (!path) return url;
  const { data, error } = await serviceClient().storage.from(BUCKET).createSignedUrl(path, seconds);
  if (error || !data) throw new Error(`Cannot sign file link: ${error?.message}`);
  return data.signedUrl;
}
const STALE_MS = 6 * 60 * 1000;

export function serviceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing Supabase service credentials');
  return createClient(url, key, { auth: { persistSession: false } });
}

async function userEmail(db: SupabaseClient, userId: string): Promise<string | null> {
  const { data: p } = await db.from('profiles').select('email').eq('id', userId).maybeSingle();
  if (p?.email) return p.email;
  const { data } = await db.auth.admin.getUserById(userId);
  return data?.user?.email ?? null;
}

const missing = (v: any) => v === undefined || v === null || v === 'מידע חסר';
const show = (v: any) => (missing(v) ? 'מידע חסר' : String(v));
const money = (v: any) => (missing(v) || v === '' ? 'מידע חסר' : `${num(v).toLocaleString('he-IL')} ₪`);

interface RunOptions {
  assessmentId: string;
  /** Admin-entered financials. When present, no PDF is read. */
  admin?: AdminFinancialInput;
  /** Re-run even if a finished/in-flight analysis exists */
  force?: boolean;
}

export interface RunResult {
  status: 'completed' | 'processing';
  analysisId: string;
  pdfUrl?: string;
  held?: boolean;
}

/**
 * Runs the whole analysis for one assessment. Safe to call twice: an in-flight or finished run is returned as is.
 * (Replaces the Make.com scenario "SmartRisk Form Collection".)
 */
export async function runAssessmentAnalysis(opts: RunOptions): Promise<RunResult> {
  const db = serviceClient();
  const { assessmentId } = opts;

  const { data: assessment, error: aErr } = await db.from('assessments').select('id, user_id').eq('id', assessmentId).single();
  if (aErr || !assessment) throw new Error('Assessment not found');
  const userId: string = assessment.user_id;

  // ---- idempotency / lock ----
  const { data: existing } = await db
    .from('analyses').select('id, status, pdf_url, updated_at, analysis_content')
    .eq('assessment_id', assessmentId).order('created_at', { ascending: false }).limit(1).maybeSingle();

  if (existing && !opts.admin && !opts.force) {
    if (existing.status === 'completed' && existing.pdf_url) {
      return { status: 'completed', analysisId: existing.id, pdfUrl: existing.pdf_url, held: !!existing.analysis_content?.held };
    }
    if (existing.status === 'processing' && Date.now() - new Date(existing.updated_at).getTime() < STALE_MS) {
      return { status: 'processing', analysisId: existing.id };
    }
  }

  const base = { status: 'processing', error_message: null, analysis_content: { stage: 'started' }, updated_at: new Date().toISOString() };
  let analysisId: string;
  if (existing) {
    await db.from('analyses').update({ ...base, pdf_url: null }).eq('id', existing.id);
    analysisId = existing.id;
  } else {
    const { data: created, error } = await db.from('analyses').insert({ assessment_id: assessmentId, user_id: userId, ...base }).select('id').single();
    if (error || !created) throw new Error(`Cannot create analysis row: ${error?.message}`);
    analysisId = created.id;
  }
  const stage = (s: string) => db.from('analyses').update({ analysis_content: { stage: s }, updated_at: new Date().toISOString() }).eq('id', analysisId);

  try {
    // ---- load data ----
    const [{ data: rows }, { data: files }] = await Promise.all([
      db.from('assessment_data').select('section, data').eq('assessment_id', assessmentId),
      db.from('files').select('*').eq('assessment_id', assessmentId),
    ]);
    const sections: SectionData = normalizeSections(rows || []);
    const biz = sections.business_details || {};
    const fin = sections.financial_data || {};
    const personal = sections.personal_details || {};
    const byCat = (c: string) => (files || []).find((f: any) => (f.file_category || 'general') === c);

    // ---- financials: admin input > uploaded PDFs > form estimates ----
    let years: YearData[] | null = null;
    let ownerSalary = num(fin.average_owner_salary);
    let fromDocuments = false;
    const extraction: any[] = [];
    const notes: string[] = [];

    if (opts.admin?.years?.length) {
      years = opts.admin.years.map((y) => ({
        year: y.year ?? null, income: num(y.income), additionalIncome: num(y.additionalIncome),
        costOfGoods: num(y.costOfGoods), adminExpenses: num(y.adminExpenses), salaries: num(y.salaries),
        ownerSalary: num(y.ownerSalary), reportedProfit: y.reportedProfit == null ? null : num(y.reportedProfit),
      }));
      const withOwner = years.filter((y) => y.ownerSalary > 0);
      if (withOwner.length) ownerSalary = Math.round(withOwner.reduce((a, y) => a + y.ownerSalary, 0) / withOwner.length);
    } else {
      const slots = ['profit_loss_year_a', 'profit_loss_year_b', 'profit_loss_year_c'].map(byCat).filter(Boolean) as any[];
      if (slots.length) {
        await stage('reading_documents');
        fromDocuments = true;
        const results = await Promise.all(
          slots.map((f) => signed(f.file_url, 900).then((url) => extractPnl(url, f.file_type || 'application/pdf')).then((r) => ({ ok: true as const, f, r }), (e) => ({ ok: false as const, f, e }))),
        );
        results.forEach((x) => extraction.push(x.ok ? { file: x.f.file_name, category: x.f.file_category, ...x.r } : { file: x.f.file_name, category: x.f.file_category, error: String((x as any).e?.message) }));
        const good = results.filter((x): x is Extract<typeof x, { ok: true }> => x.ok);
        results.filter((x) => !x.ok).forEach((x: any) => notes.push(`לא ניתן היה לקרוא את הקובץ ${x.f.file_name}: ${x.e?.message}`));
        results.forEach((x) => x.ok && x.r.confidence < 60 && notes.push(`רמת הביטחון בקריאת הקובץ ${x.f.file_name} נמוכה (${x.r.confidence}%) ולכן מומלץ לאמת את הנתונים.`));
        good.forEach((g) => {
          const y = g.r.data.year ?? 'לא ידועה';
          if (g.r.periodMonths < 12) notes.push(`הדוח של שנת ${y} מכסה ${g.r.periodMonths} חודשים בלבד ולא שנה מלאה, ולכן הממוצעים והמגמות חושבו לפי שווה ערך לשנה מלאה (התאמה פרופורציונלית).`);
          if (g.r.data.salaries === 0) notes.push(`בדוח של שנת ${y} לא נמצא פירוט משכורות, ולכן ההוצאות המנהליות עשויות לכלול שכר.`);
          const base = Math.abs(g.r.data.income) || 1;
          if (Math.abs(g.r.reconciliationDiff) / base > 0.01) notes.push(`בדוח של שנת ${y} קיים פער בין סכום הסעיפים לרווח המדווח, ומומלץ לאמת את הנתונים מול הדוח המקורי.`);
        });
        if (good.length) {
          const fixed = fixSequentialYears(good.map((g) => ({ year: g.r.data.year, fileName: g.f.file_name })));
          years = good.map((g, i) => ({ ...g.r.data, year: fixed[i], months: g.r.periodMonths }));
        }
      }
      const f126 = byCat('form_126');
      if (f126) {
        await stage('reading_payroll');
        try {
          const v = await extractOwnerSalary(await signed(f126.file_url, 900), f126.file_type || 'application/pdf', String(biz.business_owner_full_name || ''));
          if (v > 0) ownerSalary = v;
          else notes.push('לא נמצאה משכורת בעלים בטופס 126, ולכן נעשה שימוש בנתון שהוזן בשאלון.');
        } catch (e: any) {
          notes.push(`לא ניתן היה לקרוא את טופס 126: ${e?.message}`);
        }
      }
    }
    if (years) years = years.map((y) => ({ ...y, ownerSalary: y.ownerSalary || ownerSalary }));

    const rowsComputed = years ? buildRows(years) : null;
    const profitability = computeProfitability({
      rows: rowsComputed, askedPrice: num(fin.asking_price), ownerSalary,
      formAnnualRevenue: num(fin['ממוצע מחזור שנתי'] ?? fin.operating_profit), formBusinessProfit: num(fin.average_business_profit),
    });

    // ---- AI narrative ----
    await stage('writing_summary');
    const narrative = await writeNarrative({
      sections: { ...sections, financial_notes: notes },
      yearsSummary: rowsComputed && rowsComputed.map((r) => ({ year: r.year, note_partial_year_if_under_12_months: extraction.find((e) => e.data?.year === r.year)?.periodMonths, income: r.income, additionalIncome: r.additionalIncome, costOfGoods: r.costOfGoods, grossProfit: r.grossProfit, adminExpenses: r.adminExpenses, salaries: r.salaries, reportedProfit: r.reportedProfit })),
    });

    // Monthly expenses for the working-capital figure: real average when documents exist, else the old default
    const monthlyExpenses = rowsComputed?.length
      ? Math.round(rowsComputed.reduce((a, r) => a + r.costOfGoods + r.adminExpenses + r.salaries, 0) / rowsComputed.length / 12)
      : 30000;

    const report: ReportData = {
      serialNumber: String(randomInt(0, 1_000_000)).padStart(6, '0'),
      createdAt: new Date().toLocaleDateString('he-IL'),
      businessInfo: narrative.businessDescription,
      fields: {
        'שם העסק': show(biz.business_name), 'סוג העסק': show(biz.business_type), 'סטטוס משפטי': show(biz.business_structure),
        'כתובת העסק': show(biz.business_location), 'עיר': show(biz.city), 'איש קשר': show(biz.business_owner_full_name),
        'תאריך הקמה': show(biz.establishment_date), "מס' עובדים": show(biz.employee_count), 'שטח העסק': show(biz.business_area),
        'ימים ושעות פתיחה': show(biz.operating_hours), 'האם הנדל"ן בשכירות': show(biz.has_rental_property),
        'מועד סיום השכירות': show(biz.rental_end_date), 'קיימת אופציה לחידוש': show(biz.has_renewal_option),
        'תקופת האופציה לחידוש': show(biz.renewal_duration), 'שכר דירה חודשי': money(biz.monthly_rent),
        'עלות פיקדון שכר דירה': money(biz.rental_deposit_cost),
        'רישיונות ואישורים': show(biz.licenses_permits), 'כולל מלאי': show(fin.is_inventory_included_in_price),
        'שווי המלאי': money(fin.inventory_value_in_price), 'ערך ריהוט מטלטלין וציוד': money(fin.equipment_value),
        'תביעות קיימות': show(fin.legal_claims_details), 'סיבת המכירה': show(biz.sale_reason),
        'ניתן להעביר למיקום אחר': show(biz.can_be_relocated), 'תמיכה מצד בעל העסק': show(biz.seller_offers_support),
        'זמן תמיכת בעל העסק': show(biz.support_duration), 'זכיינות': show(biz.is_franchise),
      },
      swot: {
        strengths: show(sections.swot_analysis?.strengths), weaknesses: show(sections.swot_analysis?.weaknesses),
        opportunities: show(sections.swot_analysis?.opportunities), threats: show(sections.swot_analysis?.threats),
      },
      profitability,
      years: rowsComputed,
      workingCapital: workingCapitalText(parseDelayMonths(`${fin.additional_payment_details ?? ''} ${fin.payment_terms ?? ''}`) ?? narrative.paymentDelayMonths, monthlyExpenses),
      summary: {
        positives: narrative.positives,
        missing: [...narrative.missingOrRisky, ...notes],
        ownerSalaryNote: narrative.ownerSalaryIncludedInProfit,
      },
      trends: rowsComputed ? computeTrends(rowsComputed) : null,
      fromDocuments,
    };

    // ---- PDF + storage ----
    await stage('building_pdf');
    const pdf = await renderReportPdf(report);
    const path = `${userId}/${assessmentId}/report_${randomUUID()}.pdf`;
    const { error: upErr } = await db.storage.from(BUCKET).upload(path, pdf, { contentType: 'application/pdf', upsert: false });
    if (upErr) throw new Error(`Upload failed: ${upErr.message}`);
    const pdfUrl = db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

    // Reports built from AI-read documents are held for admin review (same as before: only the admin got them).
    const held = fromDocuments && process.env.REPORT_HOLD_FOR_REVIEW !== 'false';

    await db.from('analyses').update({
      status: 'completed', pdf_url: pdfUrl, error_message: null, updated_at: new Date().toISOString(),
      analysis_content: { stage: 'done', held, report, pdfPath: path, extraction },
    }).eq('id', analysisId);
    await db.from('assessments').update({ status: held ? 'submitted_to_webhook' : 'analyzed', updated_at: new Date().toISOString() }).eq('id', assessmentId);

    // ---- WhatsApp ----
    const linkForSending = await signed(pdfUrl, 30 * DAY);
    const caption = `ניתוח סיכון רכישת עסק - ${biz.business_name ?? ''}`;
    const fileName = `${caption}.pdf`;
    const copyTo = process.env.REPORT_COPY_WHATSAPP;
    if (copyTo) {
      const r = await sendReportByWhatsApp({ chatId: `${copyTo.replace(/\D/g, '')}@c.us`, fileUrl: linkForSending, fileName, caption });
      if (!r.ok) console.error('WhatsApp (admin copy) failed:', r.error);
    }
    if (!held) {
      const chatId = toWhatsAppChatId(personal.mobile_phone);
      if (chatId) {
        const r = await sendReportByWhatsApp({ chatId, fileUrl: linkForSending, fileName, caption });
        if (!r.ok) console.error('WhatsApp (user) failed:', r.error);
      }
    }

    // ---- Email (Resend) ----
    const mailBase = { businessName: String(biz.business_name ?? ''), pdf, fileName, downloadUrl: linkForSending };
    const copyMail = process.env.REPORT_COPY_EMAIL;
    if (copyMail) {
      const r = await sendReportEmail({ ...mailBase, to: copyMail, internalCopy: held });
      if (!r.ok) console.error('Email (admin copy) failed:', r.error);
    }
    if (!held) {
      const to = await userEmail(db, userId);
      if (to && to !== copyMail) {
        const r = await sendReportEmail({ ...mailBase, to });
        if (!r.ok) console.error('Email (user) failed:', r.error);
      }
    }

    return { status: 'completed', analysisId, pdfUrl, held };
  } catch (e: any) {
    console.error('Assessment analysis failed:', e);
    await db.from('analyses').update({ status: 'failed', error_message: String(e?.message || e).slice(0, 500), updated_at: new Date().toISOString() }).eq('id', analysisId);
    throw e;
  }
}

/** Admin approves a held report: releases it to the user and sends it by WhatsApp. */
export async function releaseReport(assessmentId: string) {
  const db = serviceClient();
  const { data: a } = await db.from('analyses').select('id, pdf_url, analysis_content').eq('assessment_id', assessmentId).eq('status', 'completed').order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (!a?.pdf_url) throw new Error('No completed report');
  await db.from('analyses').update({ analysis_content: { ...a.analysis_content, held: false } }).eq('id', a.id);
  await db.from('assessments').update({ status: 'analyzed' }).eq('id', assessmentId);
  const linkForSending = await signed(a.pdf_url, 30 * DAY);
  const { data: p } = await db.from('assessment_data').select('data').eq('assessment_id', assessmentId).eq('section', 'personal_details').maybeSingle();
  const chatId = toWhatsAppChatId(p?.data?.mobile_phone);
  const name = a.analysis_content?.report?.fields?.['שם העסק'] ?? '';
  if (chatId) await sendReportByWhatsApp({ chatId, fileUrl: linkForSending, fileName: `ניתוח סיכון רכישת עסק - ${name}.pdf`, caption: `ניתוח סיכון רכישת עסק - ${name}` });
  const { data: asmt } = await db.from('assessments').select('user_id').eq('id', assessmentId).single();
  const to = asmt ? await userEmail(db, asmt.user_id) : null;
  if (to) {
    const res = await fetch(linkForSending);
    if (res.ok) {
      const r = await sendReportEmail({ to, businessName: String(name), pdf: Buffer.from(await res.arrayBuffer()), fileName: `ניתוח סיכון רכישת עסק - ${name}.pdf`, downloadUrl: linkForSending });
      if (!r.ok) console.error('Email (release) failed:', r.error);
    }
  }
}
