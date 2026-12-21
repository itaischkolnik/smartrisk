import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../lib/supabase/server';
import { serviceClient } from '../../../services/report/pipeline';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Report download links for the logged-in user's assessments. Reports held for admin review are not listed. */
export async function GET() {
  const supabase = createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data } = await serviceClient()
    .from('analyses')
    .select('assessment_id, pdf_url, analysis_content, created_at')
    .eq('user_id', session.user.id)
    .eq('status', 'completed')
    .not('pdf_url', 'is', null)
    .order('created_at', { ascending: true }); // later rows overwrite earlier ones below

  const reports: Record<string, string> = {};
  for (const r of data || []) {
    if (r.analysis_content?.held) delete reports[r.assessment_id];
    else reports[r.assessment_id] = r.pdf_url;
  }
  return NextResponse.json({ reports });
}
