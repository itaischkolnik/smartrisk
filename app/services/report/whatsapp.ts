// GreenAPI "send file by URL" (replaces the Make.com GreenAPI module)

export async function sendReportByWhatsApp(opts: {
  chatId: string;
  fileUrl: string;
  fileName: string;
  caption: string;
}): Promise<{ ok: boolean; error?: string }> {
  const id = process.env.GREENAPI_ID_INSTANCE;
  const token = process.env.GREENAPI_API_TOKEN;
  if (!id || !token) return { ok: false, error: 'GreenAPI is not configured' };
  try {
    const host = process.env.GREENAPI_HOST || 'https://api.green-api.com';
    const res = await fetch(`${host}/waInstance${id}/sendFileByUrl/${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatId: opts.chatId, urlFile: opts.fileUrl, fileName: opts.fileName, caption: opts.caption }),
    });
    if (!res.ok) return { ok: false, error: `GreenAPI ${res.status}: ${(await res.text()).slice(0, 200)}` };
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'GreenAPI request failed' };
  }
}
