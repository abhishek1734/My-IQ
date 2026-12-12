import Link from 'next/link';
import Image from 'next/image';
import johnsonPortrait from '../public/katherine-johnson.webp';
import sampleReportBackground from '../public/sample-report-background.png.png';
import { FAQ } from '../components/faq';
import { CoffeeSupport } from '../components/coffee-support';

import { ArrowDown, ArrowRight, Award, BookOpen, ChartNoAxesColumnIncreasing, Check, Clock3, Download, Fingerprint, Grid2X2, Layers3, ListChecks, LockKeyhole, Network, ScanLine, ShieldCheck } from 'lucide-react';
import { Footer, Header, StartButton } from '../components/site';
import { ReportPreview } from '../components/report-preview';
import { MotionSequence } from '../components/motion-entrance';
import { latestAssessmentVersion, questionSet } from '../lib/assessment';
import { brand } from '../lib/brand';
import { canonicalOrigin, pageMetadata, websiteSchema } from '../lib/seo';

const productionHomepage = process.env.VERCEL_ENV === 'production' ||
  (!process.env.VERCEL_ENV && (!brand.siteUrl || new URL(brand.siteUrl).origin === canonicalOrigin.origin));
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION ||
  (productionHomepage ? 'VAPqtku60NN5IWeeCkr5fHzMUAneBIm1jqTQG4ilAzg' : undefined);

export const metadata = {
  ...pageMetadata('/'),
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
};

const assessmentItems = questionSet(latestAssessmentVersion);
const currentQuestions = assessmentItems.filter(item => 'category' in item);

const steps = [
  {
    title: 'Take the assessment',
    text: `Answer ${currentQuestions.length} cognitive questions and ${assessmentItems.length - currentQuestions.length} personality prompts at your own pace.`,
    illustration: <div className="step-illustration step-illustration-puzzle" aria-hidden="true">
      <div className="step-preview step-puzzle">
        <span className="step-puzzle-circle" /><span className="step-puzzle-square" />
        <span className="step-puzzle-diamond" /><span className="step-puzzle-missing">?</span>
      </div>
    </div>,
  },
  {
    title: 'Explore your results',
    text: 'See how many answers you got right and review your personality snapshot.',
    illustration: <div className="step-illustration step-illustration-score" aria-hidden="true">
      <div className="step-preview step-score">
        <div><span>Practice score</span><strong>24<small> / {currentQuestions.length}</small></strong><span>Correct answers</span></div>
        <div className="step-score-ring"><span>80%</span></div>
      </div>
    </div>,
  },
  {
    title: 'Understand your profile',
    text: 'Compare your results across six abilities and see what you’d like to practice next.',
    illustration: <div className="step-illustration step-illustration-profile" aria-hidden="true">
      <div className="step-preview step-profile">
        <strong>Cognitive profile</strong>
        {[['Logic', '100%'], ['Memory', '50%'], ['Patterns', '100%']].map(([label, width]) =>
          <div className="step-profile-row" key={label}><span>{label}</span><span className="track"><span style={{ width }} /></span></div>
        )}
      </div>
    </div>,
  },
];
const abilities = [
  { icon: Network, title: 'Logical reasoning', score: 2, text: 'Draw a conclusion from the evidence, like checking whether a set of instructions is consistent.' },
  { icon: Grid2X2, title: 'Pattern recognition', score: 1, text: 'Spot a repeated structure, like noticing what tends to happen before a recurring problem.' },
  { icon: ScanLine, title: 'Spatial reasoning', score: 2, text: 'Picture how things fit or turn, like deciding whether furniture will fit through a doorway.' },
  { icon: Layers3, title: 'Working memory', score: 1, text: 'Hold information briefly, like remembering several instructions while carrying out the first one.' },
  { icon: BookOpen, title: 'Verbal reasoning', score: 2, text: 'Work out how words and ideas relate, like following an argument in an article.' },
  { icon: Fingerprint, title: 'Numerical reasoning', score: 1, text: 'Use numbers to compare options, like working out which pack offers the better price per item.' },
];

export default function Home() {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }} />
    <Header sticky /><main id="main" className="home-main">
    <section className="hero"><MotionSequence className="wrap hero-grid" items=".hero-copy > *, .report-stage" revealOnMount>
      <div className="hero-copy">
        <h1>Discover how<br className="desktop-break" /> your <em>mind works.</em></h1>
        <p>Explore how you reason, remember, and solve problems. Get a personal report across six cognitive abilities and a snapshot of your everyday preferences.</p>
        <div className="hero-desktop-start"><StartButton /></div>
        <div className="hero-mobile-start" role="group" aria-labelledby="gender-start-label">
          <p id="gender-start-label">Select your gender to start</p>
          <div className="hero-gender-options">
            <Link className="button primary" href="/assessment">Male</Link>
            <Link className="button primary" href="/assessment">Female</Link>
          </div>
        </div>
        <div className="hero-meta"><span><Clock3 size={16} /> About 15–20 minutes</span><span><LockKeyhole size={16} /> No account required</span></div>
      </div>
      <ReportPreview />
    </MotionSequence></section>
    <div className="trust"><MotionSequence className="wrap trust-grid" revealOnMount>
      <Link href="/methodology"><ListChecks size={22} /><span><strong>Clear methodology</strong><small>See what each question measures</small></span></Link>
      <Link href="/privacy"><ShieldCheck size={22} /><span><strong>Private by default</strong><small>Guest results stay on this device</small></span></Link>
      <Link href="/sample-report"><ChartNoAxesColumnIncreasing size={22} /><span><strong>Transparent results</strong><small>Understand how scores are shown</small></span></Link>
    </MotionSequence></div>
    <section className="wrap section" id="how-it-works">
      <MotionSequence className="section-heading"><span className="eyebrow"><ArrowDown size={15} /> How it works</span><h2>From questions to clarity.</h2><p>Take the assessment and see how you performed across six abilities.</p></MotionSequence>
      <MotionSequence className="cards three assessment-steps">
        {steps.map(({ illustration, title, text }) => <article key={title}>
          {illustration}
          <h3>{title}</h3>
          <p>{text}</p>
        </article>)}
      </MotionSequence>
    </section>
    <section className="wrap section" id="sample-report" aria-labelledby="sample-report-title">
      <MotionSequence className="sample-report-feature" items=".sample-report-preview-image, .sample-report-copy > *">
        <Image
          className="sample-report-preview-image"
          src={sampleReportBackground}
          alt="Tablet displaying an example Cogniva report with answer review and ability charts"
          unoptimized
        />
        <div className="sample-report-copy">
          <h2 id="sample-report-title">See more<br /> than a <span>score.</span></h2>
          <p>Review your answers and see your results by ability.</p>
          <Link className="button primary" href="/sample-report">Explore the sample report</Link>
        </div>
      </MotionSequence>
    </section>
    <section className="wrap section" id="cognitive-blueprint" aria-labelledby="blueprint-title">
      <MotionSequence className="section-heading">
        <h2 id="blueprint-title">Your cognitive blueprint</h2>
        <p>Explore how the six abilities in your practice report show up in everyday tasks.</p>
        <span className="eyebrow">Illustrative profile</span>
      </MotionSequence>
      <MotionSequence className="cards three blueprint-cards">
        {abilities.map(({ icon: Icon, title, score, text }) => {
          const total = currentQuestions.filter(question => question.category === title).length;
          const correct = Math.min(score, total);
          return <article className="card blueprint-card" key={title}>
          <div className="blueprint-card-header">
            <div className="blueprint-gauge" style={{ backgroundImage: `conic-gradient(var(--primary) ${correct / total * 100}%, #dee9fa 0)` }}>
              <span><strong>{correct}</strong><small>of {total}</small></span>
            </div>
            <div><Icon size={18} aria-hidden="true" /><h3>{title}</h3></div>
          </div>
          <p>{text}</p>
        </article>;
        })}
      </MotionSequence>
    </section>
    <div className="wrap section perspective-sections">
      <section className="split-section" id="where-you-stand" aria-labelledby="stand-title">
        <MotionSequence className="stand-copy" items=":scope > h2, :scope > p, .stand-checklist > li">
          <h2 id="stand-title">Where you stand</h2>
          <p>A percentile places a score within a comparison group. Here’s how to read one.</p>
          <ul className="stand-checklist">
            <li><Check size={19} aria-hidden="true" />A percentile depends on who is in the comparison group.</li>
            <li><Check size={19} aria-hidden="true" />The same score can fall at different percentiles in different groups.</li>
            <li><Check size={19} aria-hidden="true" />Your Cogniva report shows how many practice questions you answered correctly.</li>
          </ul>
        </MotionSequence>
        <MotionSequence className="stand-stage">
          <div className="card stand-card">
            <span className="eyebrow">Illustrative ranking</span>
            <div className="stand-metrics">
              <div><span>Example percentile</span><strong>80th</strong></div>
              <div><span>Scores below yours</span><strong>80 of 100</strong></div>
            </div>
            <div className="stand-dots" aria-hidden="true">
              {Array.from({ length: 100 }, (_, index) => <span key={index} className={index < 80 ? 'stand-dot-filled' : undefined} />)}
            </div>
            <p>This example uses a hypothetical group of 100 people. Cogniva practice results do not include a population ranking.</p>
          </div>
        </MotionSequence>
      </section>
      <MotionSequence as="section" className="history-feature" items=".history-feature-image, .history-feature-copy > *, .history-feature-examples" id="skills-in-history" aria-labelledby="history-feature-title">
        <div className="history-feature-image">
          <Image src={johnsonPortrait} unoptimized alt="Illustrated portrait of Katherine Johnson with orbital paths behind her" sizes="(max-width: 700px) 100vw, (max-width: 1023px) 36vw, 400px" />
        </div>
        <div className="history-feature-copy">
          <h2 id="history-feature-title">Cognitive skills in history</h2>
          <p>Katherine Johnson used mathematical reasoning to calculate trajectories for early NASA spaceflights.</p>
          <Link className="history-feature-link" href="/courses">Explore the learning library <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <dl className="history-feature-examples">
          <div><dt>Katherine Johnson</dt><dd>Orbital calculations</dd></div>
          <div><dt>Ada Lovelace</dt><dd>Early computing algorithms</dd></div>
          <div><dt>Florence Nightingale</dt><dd>Visualizing health data</dd></div>
        </dl>
      </MotionSequence>
    </div>
    <section className="tint" id="practice-resources" aria-label="Practice resources">
      <MotionSequence className="wrap section cards three resource-cards">
        <article className="card resource-card">
          <div className="step-illustration step-illustration-score" aria-hidden="true">
            <div className="step-preview resource-certificate">
              <Award size={25} />
              <strong>Practice completion</strong>
              <span className="resource-line" /><span className="resource-line short" />
            </div>
          </div>
          <h3>Completion certificate</h3>
          <p>Save a personal record of your completed practice assessment from your dashboard.</p>
          <Link className="text-link" href="/dashboard">View your dashboard <ArrowRight size={16} /></Link>
        </article>
        <article className="card resource-card">
          <div className="step-illustration step-illustration-puzzle" aria-hidden="true">
            <div className="step-preview resource-training">
              <strong>Memory sequence</strong>
              <div className="resource-memory">{[4, 1, 8, 3].map(number => <span key={number}>{number}</span>)}</div>
            </div>
          </div>
          <h3>Brain training</h3>
          <p>Practice memory, attention, and pattern recognition with short exercises.</p>
          <Link className="text-link" href="/training">Explore exercises <ArrowRight size={16} /></Link>
        </article>
        <article className="card resource-card">
          <div className="step-illustration step-illustration-profile" aria-hidden="true">
            <div className="step-preview resource-library">
              {['Reading a score', 'Spotting patterns'].map(title => <div className="resource-lesson" key={title}>
                <span className="tile-icon"><BookOpen size={15} /></span><div><strong>{title}</strong><span className="resource-line" /></div>
              </div>)}
            </div>
          </div>
          <h3>Learning library</h3>
          <p>Learn how reasoning tasks and assessment results are interpreted.</p>
          <Link className="text-link" href="/courses">Browse lessons <ArrowRight size={16} /></Link>
        </article>
      </MotionSequence>
    </section>
    <section className="wrap section split-section download-results-section" id="download-results" aria-labelledby="download-results-title">
      <MotionSequence className="download-certificate-stage">
        <div className="download-certificate-preview" role="img" aria-label="Sample Cogniva completion certificate for a completed practice assessment">
          <div className="download-certificate-brand">Cogniva<span>.</span></div>
          <span className="download-certificate-icon"><Award size={30} aria-hidden="true" /></span>
          <span className="download-certificate-label">Sample certificate</span>
          <strong>Practice completion</strong>
          <p>Completed the<br />Cogniva practice assessment</p>
          <span className="download-certificate-date">June 1, 2026</span>
        </div>
      </MotionSequence>
      <MotionSequence className="download-results-copy" items=":scope > h2, :scope > p, .stand-checklist > li, :scope > a">
        <h2 id="download-results-title">Take your results with you</h2>
        <p>Finish the assessment to see your practice score and save a copy for later.</p>
        <ul className="stand-checklist">
          <li><Check size={19} aria-hidden="true" />Save your score and six-ability breakdown as a PDF.</li>
          <li><Check size={19} aria-hidden="true" />Keep a separate completion certificate for your records.</li>
        </ul>
        <Link className="button primary" href="/assessment"><Download size={18} aria-hidden="true" /> Start the test to get your report</Link>
      </MotionSequence>
    </section>
    <MotionSequence as="section" className="wrap section split-section homepage-pricing" items=":scope > div > *, :scope > article" id="pricing">
      <div><h2>Start practicing for free.</h2><p>Take the assessment, review your practice report, and save a personal completion record in this browser.</p><Link className="text-link" href="/pricing">See pricing and membership availability <ArrowRight size={16} /></Link></div>
      <article className="card stack"><h3>Guest practice</h3><div className="score">Free</div><p>One practice assessment, a category breakdown, and a printable completion record.</p><StartButton /></article>
      <CoffeeSupport />
    </MotionSequence>
    <section className="tint"><MotionSequence className="wrap section reading" items=":scope > h2, .faq > details"><h2>Frequently asked questions</h2><FAQ /></MotionSequence></section>
    <section className="wrap final-section"><MotionSequence className="final-cta" items=":scope > div > *, :scope > a"><div><h2>Ready to explore your abilities?</h2><p>Try the short practice assessment at your own pace.</p></div><StartButton /></MotionSequence></section>
  </main><Footer /></>;
}
