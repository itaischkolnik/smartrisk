import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../../lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Called when the user finishes the form. It only marks the assessment as submitted (fast).
 * The analysis itself runs in /api/assessment/[id]/process, which the success page triggers and polls.
 * (This route used to post everything to a Make.com webhook.)
 */
export async function POST(request: Request) {
  try {
    const { assessmentId } = await request.json();
    if (!assessmentId) return NextResponse.json({ error: 'Assessment ID is required' }, { status: 400 });

    const supabase = createServerSupabaseClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: assessment, error } = await supabase
      .from('assessments').select('id, user_id').eq('id', assessmentId).single();
    if (error || !assessment || assessment.user_id !== session.user.id) {
      return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
    }

    const { error: updateError } = await supabase
      .from('assessments')
      .update({ status: 'submitted_to_webhook', updated_at: new Date().toISOString() })
      .eq('id', assessmentId);
    if (updateError) console.error('Error updating assessment status:', updateError);

    return NextResponse.json({ success: true, assessmentId });
  } catch (error) {
    console.error('Error in submission:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
