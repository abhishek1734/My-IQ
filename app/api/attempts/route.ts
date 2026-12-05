import { supabase } from '../../../lib/supabase';
import { isAssessmentVersion, validAnswers } from '../../../lib/assessment';

export async function POST(request: Request) {
  const client = await supabase();
  if (!client || !(await client.auth.getUser()).data.user) return Response.json({ error: 'Sign in to save an attempt.' }, { status: 401 });
  const body = await request.text();
  if (body.length > 2048) return Response.json({ error: 'Invalid attempt.' }, { status: 400 });
  let attempt;
  try { attempt = JSON.parse(body); } catch { return Response.json({ error: 'Invalid attempt.' }, { status: 400 }); }
  if (!attempt || !isAssessmentVersion(attempt.version) || typeof attempt.id !== 'string' ||
      !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(attempt.id) || !validAnswers(attempt.answers, attempt.version) ||
      typeof attempt.completedAt !== 'string' || !Number.isFinite(Date.parse(attempt.completedAt))) {
    return Response.json({ error: 'Invalid attempt.' }, { status: 400 });
  }
  const { error } = await client.from('practice_attempts').upsert(
    { id: attempt.id, version: attempt.version, answers: attempt.answers, completed_at: attempt.completedAt },
    { onConflict: 'user_id,id', ignoreDuplicates: true },
  );
  return error ? Response.json({ error: 'Could not save the attempt.' }, { status: 500 }) : Response.json({ saved: true });
}
