import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicPage, StartButton } from '../../components/site';
import { Training } from '../../components/training';
import { FAQ } from '../../components/faq';

const content = {
  'how-it-works': { title: 'How it works', text: ['Start with a word to remember, then work through 16 scored questions at your own pace. Memory sequences are shown briefly, with an option to keep them visible. Your browser saves guest progress on this device.', 'After submitting, review your total correct answers and your results across six abilities.'] },
  methodology: { title: 'Assessment methodology', text: ['The current practice assessment has 16 original scored questions covering logical reasoning, pattern recognition, spatial reasoning, working memory, verbal reasoning, and numerical reasoning. Optional reflections are unscored.', 'Each correct answer is worth one point. Incorrect answers receive zero points. Category totals depend on how many questions were asked in that category. There is no time adjustment or population comparison.', 'This short question set has no validated IQ conversion or norms. Scores describe performance on the questions you answered.'] },
  about: { title: 'About Cogniva', text: ['Cogniva is an online cognitive assessment platform for people curious about how they think. Take a short IQ-style assessment, review your performance across six abilities, and explore exercises for the skills you’d like to practice.'] },
  help: { title: 'Help center', text: ['Explore common questions about the assessment, your results, and membership.'] },
  contact: { title: 'Contact', text: ['A support address will be available when the service launches. For help using this version, visit the help center.'] },
  verify: { title: 'Certificate verification', text: ['This version issues personal practice completion records. Public verification is unavailable. Completion records do not confer professional qualifications.'] },
  privacy: { title: 'Privacy and data', text: ['Guest assessment progress, results, and optional age and education answers are stored in this browser. Anyone with access to the same browser profile can open your guest dashboard. Use the data controls in your dashboard to delete them.', 'When account access is configured, email and authentication details are processed by the account provider. Guest results remain stored on this device.'] },
  terms: { title: 'Terms of use', text: ['Cogniva provides educational practice materials. Use the assessment for personal exploration. Results are not intended for clinical, educational placement, or employment decisions.', 'Production terms will be published before public launch.'] },
  'subscription-policy': { title: 'Subscription and refunds', text: ['Membership is not available for purchase. Development checkout, when configured, uses Stripe test mode. No live charges, renewals, or refunds occur in test mode.'] },
  training: { title: 'Brain training', text: ['Try short exercises in memory, attention, and pattern recognition.'] },
  courses: { title: 'Learning library', text: ['Short lessons to help you understand reasoning tasks and read your practice results.'] },
  faq: { title: 'Frequently asked questions', text: [] },
} as const;

type Topic = keyof typeof content;
export function generateStaticParams() { return Object.keys(content).map(topic => ({ topic })); }
export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  if (!Object.hasOwn(content, topic)) return {};
  const item = content[topic as Topic];
  return { title: item.title, description: item.text[0], alternates: { canonical: '/' + topic } };
}

export default async function Page({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  if (!Object.hasOwn(content, topic)) notFound();
  const item = content[topic as Topic];
  return <PublicPage><h1>{item.title}</h1>{item.text.map(text => <p key={text}>{text}</p>)}
    {(topic === 'faq' || topic === 'help') && <div className="measure"><FAQ /></div>}
    {(topic === 'methodology' || topic === 'how-it-works') && <StartButton />}
    {topic === 'privacy' && <Link className="text-link" href="/dashboard">Open local data controls</Link>}
    {topic === 'contact' && <Link className="text-link" href="/help">Open the help center</Link>}
    {topic === 'training' && <Training exercises={[
      { title: 'Working memory', prompt: 'Moon · Gate · Fern · Desk|What was the third word?', answer: 'fern', explanation: 'Fern appears after Gate and before Desk.' },
      { title: 'Attention', prompt: 'How many times does A appear in B A D A C A A B?', answer: '4', explanation: 'A appears in positions two, four, six, and seven.' },
      { title: 'Pattern recognition', prompt: 'What comes next? 3, 6, 12, 24, …', answer: '48', explanation: 'Each number is double the previous one.' },
    ]} />}
    {topic === 'courses' && <div className="cards three">
      <article className="card"><h3>Reading a category score</h3><p>Start with the number of questions in the category. A result of two out of two describes two responses, so it gives limited evidence about the ability as a whole.</p></article>
      <article className="card"><h3>Spotting number patterns</h3><p>Compare neighboring numbers. Look for consistent differences, changing differences, or a multiplier. Check whether the same rule fits every term.</p></article>
      <article className="card"><h3>Testing a logical conclusion</h3><p>Try to find a situation where all the given statements are true and the proposed conclusion fails. If you find one, the conclusion does not follow.</p></article>
    </div>}
  </PublicPage>;
}
