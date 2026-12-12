import { redirect } from 'next/navigation';
import { PublicPage } from '../../components/site';
import { ImportAttempt } from '../../components/import-attempt';
import { supabase } from '../../lib/supabase';
import { isAssessmentVersion, personalityProfile, score, validAnswers } from '../../lib/assessment';
export const metadata = { title: 'Member dashboard', robots: { index: false, follow: false } };
export default async function Page() {
  const client = await supabase();
  if (!client || !(await client.auth.getUser()).data.user) redirect('/sign-in');
  const { data, error } = await client.from('practice_attempts').select('id, version, completed_at, answers').order('completed_at', { ascending: false }).limit(50);
  return <PublicPage><h1>Member dashboard</h1><div className="stack"><ImportAttempt /><h2>Saved assessment history</h2>
    {error ? <p role="alert">Could not load saved assessments.</p> : !data?.length ? <p>You have no saved assessments in your account.</p> :
      data.filter(item => isAssessmentVersion(item.version) && validAnswers(item.answers, item.version)).map(item => <article className="card" key={item.id}>
        <h3><time dateTime={item.completed_at}>{new Date(item.completed_at).toLocaleDateString('en', { dateStyle: 'long', timeZone: 'UTC' })}</time></h3>
        {score({ id: item.id, version: item.version, completedAt: item.completed_at, answers: item.answers }).map(category =>
          <div className="progress-line" key={category.category}><span>{category.category}</span><span>{category.correct} of {category.total} correct</span></div>)}
        {item.version === 3 && <details className="stack">
          <summary>Personality snapshot</summary>
          <dl>{personalityProfile({ version: item.version, answers: item.answers }).map(({ trait, label, description }) =>
            <div key={trait}><dt>{label}</dt><dd>{description}</dd></div>)}</dl>
        </details>}
      </article>)}
  </div></PublicPage>;
}
