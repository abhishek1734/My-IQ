import Link from 'next/link';
import { FAQ } from '../components/faq';

export const metadata = { alternates: { canonical: '/' } };
import { ArrowDown, ArrowRight, BookOpen, Brain, ChartNoAxesColumnIncreasing, Check, Clock3, Fingerprint, Grid2X2, Layers3, ListChecks, LockKeyhole, Network, ScanLine, ShieldCheck } from 'lucide-react';
import { Footer, Header, StartButton } from '../components/site';
import { ReportPreview } from '../components/report-preview';

const steps = [
  { icon: ListChecks, title: 'Take the assessment', text: 'Work through a short set of questions at your own pace.' },
  { icon: ChartNoAxesColumnIncreasing, title: 'Explore your results', text: 'See how you did and review your performance by ability.' },
  { icon: Brain, title: 'Understand your profile', text: 'Learn what each category measures and where to practice next.' },
];
const abilities = [
  { icon: Network, title: 'Logical reasoning', text: 'Use rules and evidence to draw a conclusion.' },
  { icon: Grid2X2, title: 'Pattern recognition', text: 'Identify structure and predict the next item.' },
  { icon: ScanLine, title: 'Spatial reasoning', text: 'Imagine shapes and positions from another perspective.' },
  { icon: Layers3, title: 'Working memory', text: 'Hold and apply information for a short time.' },
  { icon: BookOpen, title: 'Verbal reasoning', text: 'Recognize relationships between words and ideas.' },
  { icon: Fingerprint, title: 'Numerical reasoning', text: 'Find rules and relationships in numbers.' },
];

export default function Home() {
  return <><Header /><main id="main">
    <section className="hero"><div className="wrap hero-grid">
      <div className="hero-copy">
        <h1>Discover how<br className="desktop-break" /> your <em>mind works.</em></h1>
        <p>Explore your cognitive abilities, understand your strengths, and gain personal insights through a short online assessment.</p>
        <div className="hero-desktop-start"><StartButton /></div>
        <div className="hero-mobile-start" role="group" aria-labelledby="gender-start-label">
          <p id="gender-start-label">Select your gender to start</p>
          <div className="hero-gender-options">
            <Link className="button primary" href="/assessment">Male</Link>
            <Link className="button primary" href="/assessment">Female</Link>
          </div>
        </div>
        <div className="hero-meta"><span><Clock3 size={16} /> About 5 minutes</span><span><LockKeyhole size={16} /> No account required</span></div>
      </div>
      <ReportPreview animated />
    </div></section>
    <div className="trust"><div className="wrap trust-grid">
      <Link href="/methodology"><ListChecks size={22} /><span><strong>Clear methodology</strong><small>See what each question measures</small></span></Link>
      <Link href="/privacy"><ShieldCheck size={22} /><span><strong>Private by default</strong><small>Guest results stay on this device</small></span></Link>
      <Link href="/sample-report"><ChartNoAxesColumnIncreasing size={22} /><span><strong>Transparent results</strong><small>Understand how scores are shown</small></span></Link>
    </div></div>
    <section className="wrap section" id="how-it-works">
      <div className="section-heading"><span className="eyebrow"><ArrowDown size={15} /> How it works</span><h2>From questions to clarity.</h2><p>Take the assessment and see how you performed across six abilities.</p></div>
      <div className="cards three">{steps.map(({ icon: Icon, title, text }) => <article className="card" key={title}><span className="tile-icon"><Icon size={24} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
    <section className="tint"><div className="wrap section split-section">
      <div><span className="eyebrow"><ChartNoAxesColumnIncreasing size={15} /> Sample report</span><h2>See more than a score.</h2><p>Your practice report shows the questions you answered correctly and how you did in each ability. The illustrative score curve shows how a future validated report could present an estimate.</p><Link className="button secondary" href="/sample-report">Explore the sample report <ArrowRight size={16} /></Link></div>
      <div className="card"><h3>Your practice report</h3>{['Correct answers and category totals', 'A breakdown of your cognitive abilities', 'An explanation of how results are calculated'].map(item => <div className="check-row" key={item}><Check size={18} />{item}</div>)}</div>
    </div></section>
    <section className="wrap section"><div className="section-heading"><h2>Six ways to explore how you think.</h2></div><div className="cards three">{abilities.map(({ icon: Icon, title, text }) => <article className="card" key={title}><span className="tile-icon"><Icon size={24} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="tint"><div className="wrap section cards three">
      <article className="card"><h3>Completion certificate</h3><p>Save a personal record of your completed practice assessment from your dashboard.</p><Link className="text-link" href="/dashboard">View your dashboard <ArrowRight size={16} /></Link></article>
      <article className="card"><h3>Brain training</h3><p>Practice memory, attention, and pattern recognition with short exercises.</p><Link className="text-link" href="/training">Explore exercises <ArrowRight size={16} /></Link></article>
      <article className="card"><h3>Learning library</h3><p>Learn how reasoning tasks and assessment results are interpreted.</p><Link className="text-link" href="/courses">Browse lessons <ArrowRight size={16} /></Link></article>
    </div></section>
    <section className="wrap section split-section" id="pricing"><div><h2>Start practicing for free.</h2><p>Take the assessment, review your practice report, and save a personal completion record in this browser.</p><Link className="text-link" href="/pricing">See pricing and membership availability <ArrowRight size={16} /></Link></div><article className="card stack"><h3>Guest practice</h3><div className="score">Free</div><p>One practice assessment, a category breakdown, and a printable completion record.</p><StartButton /></article></section>
    <section className="tint"><div className="wrap section reading"><h2>Frequently asked questions</h2><FAQ /></div></section>
    <section className="wrap final-section"><div className="final-cta"><div><h2>Ready to explore your abilities?</h2><p>Try the short practice assessment at your own pace.</p></div><StartButton /></div></section>
  </main><Footer /></>;
}
