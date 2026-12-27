import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '../../lib/supabase/server';
import { serviceClient } from '../../services/report/pipeline';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Opens a stored file for its owner or an admin, through a link that expires after a minute. */
export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get('path') || '';
  const [ownerId, assessmentId, fileName] = path.split('/');
  if (!fileName || path.includes('..')) return NextResponse.json({ error: 'Bad request' }, { status: 400 });

  const supabase = createServerSupabaseClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.redirect(new URL('/auth/login', request.url));

  const { data: role } = await supabase.from('admin_roles').select('is_admin').eq('email', session.user.email).maybeSingle();
  const db = serviceClient();

  if (!role?.is_admin) {
    if (ownerId !== session.user.id) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    // A report waiting for admin review is not yet the customer's to open.
    if (fileName.startsWith('report_')) {
      const { data } = await db.from('analyses').select('analysis_content')
        .eq('assessment_id', assessmentId).order('created_at', { ascending: false }).limit(1).maybeSingle();
      if (data?.analysis_content?.held) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
  }

  const { data, error } = await db.storage.from('assessment-files').createSignedUrl(path, 60);
  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
