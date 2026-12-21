import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../../../lib/supabase/server';
import { releaseReport, runAssessmentAnalysis, serviceClient } from '../../../../../services/report/pipeline';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

async function requireAdmin() {
  const supabase = createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { data } = await supabase.from('admin_roles').select('is_admin').eq('email', session.user.email).single();
  if (!data?.is_admin) return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  return null;
}

/**
 * Admin flow. Body (optional): { years: [{ year, income, additionalIncome, costOfGoods, adminExpenses, salaries, ownerSalary, reportedProfit }] }
 * With "years" the report is built from those numbers; without it the uploaded documents are re-analysed.
 */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await request.json().catch(() => ({}));
  try {
    const result = await runAssessmentAnalysis({
      assessmentId: params.id,
      force: true,
      admin: Array.isArray(body?.years) && body.years.length ? { years: body.years } : undefined,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message || 'Analysis failed' }, { status: 500 });
  }
}

/** Approve a held report: makes it visible to the user and sends it to their WhatsApp. */
export async function PUT(_req: Request, { params }: { params: { id: string } }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    await releaseReport(params.id);
    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message }, { status: 400 });
  }
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { data } = await serviceClient().from('analyses').select('status, pdf_url, analysis_content, error_message')
    .eq('assessment_id', params.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
  return NextResponse.json(data || { status: 'none' });
}
