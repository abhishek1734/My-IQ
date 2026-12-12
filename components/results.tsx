'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight, Award, BookOpen, Brain, CalendarDays, Calculator, Check, Download, Grid2X2,
  History, Layers3, LayoutDashboard, Minus, Network, ScanLine, Settings,
} from 'lucide-react';
import { brand } from '../lib/brand';
import { ageRanges, educationLevels, attemptKey, historyKey, personalityProfile, readResults, score, type Result } from '../lib/assessment';
import { StartButton } from './site';

const date = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(value));

const categoryIcons = {
  'Logical reasoning': Network,
  'Pattern recognition': Grid2X2,
  'Spatial reasoning': ScanLine,
  'Working memory': Layers3,
  'Verbal reasoning': BookOpen,
  'Numerical reasoning': Calculator,
};

function printResultDocument(kind: 'report' | 'certificate') {
  document.body.dataset.resultPrint = kind;
  window.addEventListener('afterprint', () => { delete document.body.dataset.resultPrint; }, { once: true });
  window.print();
}

function Summary({ result }: { result: Result }) {
  const categories = score(result);
  const total = categories.reduce((sum, item) => sum + item.correct, 0);
  const scoredCount = categories.reduce((sum, item) => sum + item.total, 0);
  const accuracy = Math.round(100 * total / scoredCount);
  const personality = personalityProfile(result);
  const age = ageRanges.find(item => item === result.background?.age);
  const education = educationLevels.find(item => item === result.background?.education);

  return <>
    <section className="result-overview" id="overview" aria-labelledby="result-score">
      <div className="result-overview-copy">
        <p className="result-label">Practice performance</p>
        <h2 id="result-score">{total} <span>of {scoredCount} correct</span></h2>
        <p className="result-date"><CalendarDays size={17} aria-hidden="true" /> Completed <time dateTime={result.completedAt}>{date(result.completedAt)}</time></p>
      </div>
      <div className="result-ring" style={{ backgroundImage: `conic-gradient(var(--secondary) ${100 * total / scoredCount}%, #304260 0)` }}>
        <div className="result-ring-inner"><strong>{accuracy}%</strong><span>Accuracy</span></div>
      </div>
    </section>
    <div className="result-download-actions">
      <button className="button secondary" onClick={() => printResultDocument('report')}><Download size={18} aria-hidden="true" /> Print or save report as PDF</button>
    </div>
    <section className="result-print" aria-label="Printable practice report">
      <h1>{brand.name} practice report</h1>
      <p>Completed <time dateTime={result.completedAt}>{date(result.completedAt)}</time></p>
      <h2>{total} of {scoredCount} correct · {accuracy}% accuracy</h2>
      <table><caption>Cognitive profile</caption><thead><tr><th scope="col">Ability</th><th scope="col">Correct answers</th></tr></thead>
        <tbody>{categories.map(({ category, correct, total }) => <tr key={category}><th scope="row">{category}</th><td>{correct} of {total}</td></tr>)}</tbody>
      </table>
      {personality.length > 0 && <>
        <table><caption>Personality snapshot</caption><thead><tr><th scope="col">Trait</th><th scope="col">What your responses suggest</th></tr></thead>
          <tbody>{personality.map(({ trait, label, description }) => <tr key={trait}><th scope="row">{label}</th><td>{description}</td></tr>)}</tbody>
        </table>
        <p>The snapshot describes your self-reported preferences. Each trait reflects two responses.</p>
      </>}
      <p>Each correct cognitive answer earns one point. IQ scores and country comparisons require validated norms for this assessment.</p>
    </section>
    {personality.length > 0 && <section className="result-profile" id="personality" aria-labelledby="personality-title">
      <h2 id="personality-title">Personality snapshot</h2>
      <p>Explore what your answers suggest about your everyday preferences. Each trait reflects two responses.</p>
      <ul className="result-abilities">
        {personality.map(({ trait, label, description }) => <li className="result-ability" key={trait}>
          <div className="result-ability-title"><h3>{label}</h3></div>
          <p className="result-ability-count">{description}</p>
        </li>)}
      </ul>
    </section>}
    {result.version === 3 && <section id="benchmarks" className="card stack">
      <h2>IQ and country comparisons</h2>
      <p>Unavailable. An IQ score or comparison with people in your country requires validated norms for this exact assessment and your age group.</p>
    </section>}
    <section className="result-profile" id="profile" aria-labelledby="result-profile-title">
      <h2 id="result-profile-title">Cognitive profile</h2>
      <p>See how many questions you answered correctly in each ability.</p>
      <ul className="result-abilities">
        {categories.map(({ category, correct, total }) => {
          const Icon = categoryIcons[category];
          return <li className="result-ability" key={category}>
            <div className="result-ability-title"><span className="tile-icon"><Icon size={20} aria-hidden="true" /></span><h3>{category}</h3></div>
            <p className="result-ability-count"><strong>{correct}</strong> of {total} correct</p>
            <div className="result-segments" aria-hidden="true">
              {Array.from({ length: total }, (_, index) => (
                <span key={index} className={index < correct ? 'result-segment is-correct' : 'result-segment'}>
                  {index < correct ? <Check size={14} /> : <Minus size={14} />}
                </span>
              ))}
            </div>
          </li>;
        })}
      </ul>
    </section>
    <section className="result-method" id="method">
      <span className="tile-icon"><BookOpen size={21} aria-hidden="true" /></span>
      <div><h2>How to interpret this result</h2><p>Each correct answer earns one point. Accuracy reflects your answers on this practice attempt.</p></div>
      <Link className="text-link" href="/methodology">Read the methodology <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </section>
    {(age || education) && <details className="card stack">
      <summary className="text-link">Background answers</summary>
      {age && <p><strong>Age range:</strong> {age}</p>}
      {education && <p><strong>Education:</strong> {education}</p>}
    </details>}
  </>;
}

function Certificate({ result }: { result: Result }) {
  return <section id="certificate" className="card certificate stack"><Award size={36} /><h2>Practice completion</h2><p>{brand.name} records completion of the {result.answers.length}-question practice assessment on {date(result.completedAt)}.</p><small>Personal completion record · No public verification</small><div><button className="button secondary" onClick={() => printResultDocument('certificate')}>Print or save certificate as PDF</button></div></section>;
}

export function Results({ dashboard = false }: { dashboard?: boolean }) {
  const [results, setResults] = useState<Result[] | null>(null);
  const [selected, setSelected] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => { setResults(readResults()); }, []);
  const result = results?.find(item => item.id === selected) ?? results?.[0];
  const nav = [[LayoutDashboard, 'Overview', '#overview'], [Brain, 'Cognitive profile', '#profile'], [BookOpen, 'Personality snapshot', '#personality'], [History, 'Assessment history', '#history'], [Award, 'Certificates', '#certificate'], [Settings, 'Settings', '/settings']] as const;

  if (!results) return <p role="status">Loading results…</p>;
  return <div className={dashboard ? 'dashboard-grid' : undefined}>
    {dashboard && <nav aria-label="Dashboard" className="dashboard-nav">{nav.filter(([, , href]) => href === '/settings' || (result && (href !== '#personality' || result.version === 3))).map(([Icon, label, href]) => <Link key={href} href={href}><Icon size={17} />{label}</Link>)}<Link href="/training">Brain training</Link><Link href="/courses">Courses</Link><Link href="/help">Help and support</Link></nav>}
    <div className="result-layout">
      {result ? <><Summary result={result} />
        <section id="history" className="card stack"><h3>Assessment history</h3><label className="field">Choose an attempt<select value={result.id} onChange={event => setSelected(event.target.value)}>{results.map(item => <option key={item.id} value={item.id}>{date(item.completedAt)} · {new Date(item.completedAt).toLocaleTimeString()}</option>)}</select></label></section>
        <Certificate result={result} />
      </> : <div className="card stack"><h2>No practice results yet</h2><p>Complete an assessment to see your performance and save a completion record.</p><StartButton /></div>}
      <div className="card stack"><h3>Data on this device</h3><p>Guest attempts and results are stored in this browser.</p>{confirmClear ? <div className="actions"><button className="button secondary" onClick={() => setConfirmClear(false)}>Cancel</button><button className="button primary" onClick={() => { localStorage.removeItem(historyKey); localStorage.removeItem(attemptKey); setResults([]); setConfirmClear(false); }}>Delete local assessment data</button></div> : <button className="button secondary" onClick={() => setConfirmClear(true)}>Clear local assessment data</button>}</div>
    </div>
  </div>;
}
