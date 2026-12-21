import { Resend } from 'resend';

/** Sends the report PDF by email via Resend (replaces nothing in Make: new delivery channel). */
export async function sendReportEmail(opts: {
  to: string;
  businessName: string;
  pdf: Buffer;
  fileName: string;
  downloadUrl: string;
  /** Internal copy for the admin (adds a note that it was not necessarily released to the user) */
  internalCopy?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: 'RESEND_API_KEY is not configured' };
  const from = process.env.REPORT_FROM_EMAIL || 'SmartRisk <info@smartrisk.co.il>';
  const name = escapeHtml(opts.businessName || '');
  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from,
      to: [opts.to],
      subject: `${opts.internalCopy ? '[עותק פנימי] ' : ''}ניתוח סיכון רכישת עסק - ${opts.businessName}`,
      html: `<div dir="rtl" style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#1f2937;max-width:560px">
        <h2 style="color:#1e3a8a;margin:0 0 12px">הדוח שלך מוכן</h2>
        <p>שלום,</p>
        <p>מצורף דוח ניתוח הסיכון עבור העסק <b>${name}</b>.</p>
        <p><a href="${opts.downloadUrl}" style="display:inline-block;background:#2563eb;color:#fff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:bold">הורדת הדוח (PDF)</a></p>
        ${opts.internalCopy ? '<p style="color:#b45309">הודעה זו היא עותק פנימי. ייתכן שהדוח טרם שוחרר ללקוח.</p>' : ''}
        <p style="color:#6b7280;font-size:13px">הממצאים אינם מהווים חוות דעת על טיבו של העסק, אלא נקודות שראוי לבחון במסגרת בדיקת נאותות.</p>
        <p>בברכה,<br/>צוות SmartRisk</p></div>`,
      attachments: [{ filename: opts.fileName, content: opts.pdf }],
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Email send failed' };
  }
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
