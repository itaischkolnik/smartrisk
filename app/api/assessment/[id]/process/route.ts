import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../../lib/supabase/server';
import { runAssessmentAnalysis, serviceClient } from '../../../../services/report/pipeline';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300; // Vercel Pro

async function authorize(assessmentId: string) {
  const supabase = createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  const { data: a } = await supabase.from('assessments').select('id, user_id').eq('id', assessmentId).single();
  if (!a || a.user_id !== session.user.id) return { error: NextResponse.json({ error: 'Not found' }, { status: 404 }) };
  return { userId: session.user.id };
}

/** Starts (or resumes) the analysis. Long-running: the success page calls this once and polls GET. */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const auth = await authorize(params.id);
  if (auth.error) return auth.error;
  try {
    const result = await runAssessmentAnalysis({ assessmentId: params.id });
    return NextResponse.json({ success: true, status: result.status, held: !!result.held });
  } catch (e: any) {
    return NextResponse.json({ success: false, status: 'failed', error: 'Analysis failed' }, { status: 500 });
  }
}

/** Progress for the success page. The report link is only returned once an admin has not held it. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const auth = await authorize(params.id);
  if (auth.error) return auth.error;
  const { data } = await serviceClient()
    .from('analyses').select('status, pdf_url, analysis_content, error_message')
    .eq('assessment_id', params.id).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (!data) return NextResponse.json({ status: 'pending' });
  const held = !!data.analysis_content?.held;
  return NextResponse.json({
    status: data.status,
    stage: data.analysis_content?.stage,
    held,
    pdfUrl: data.status === 'completed' && !held ? data.pdf_url : null,
  });
}
