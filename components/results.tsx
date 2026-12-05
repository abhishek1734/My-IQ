'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Brain, ChartNoAxesColumnIncreasing, History, LayoutDashboard, Settings } from 'lucide-react';
import { brand } from '../lib/brand';
import { attemptKey, historyKey, readResults, score, type Result } from '../lib/assessment';
import { StartButton } from './site';

const date = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(value));

function Summary({ result }: { result: Result }) {
  const categories = score(result);
  const total = categories.reduce((sum, item) => sum + item.correct, 0);
  return <div className="stack">
    <div className="card" id="overview"><span className="eyebrow"><ChartNoAxesColumnIncreasing size={16} /> Practice performance</span><h2>{total} of {result.answers.length} correct</h2><p>Completed {date(result.completedAt)}</p></div>
    <div className="card stack" id="profile"><h3>Cognitive profile</h3><p>Each category has two questions. These counts describe this attempt.</p>
      {categories.map(item => <div key={item.category}><div className="progress-line"><strong>{item.category}</strong><span>{item.correct} of {item.total} correct</span></div><progress aria-label={item.category} max={item.total} value={item.correct} /></div>)}
    </div>
    <div className="card" id="method"><h3>How to interpret this result</h3><p>Each correct answer contributes one point. Category totals reflect the items in this set. <Link className="text-link" href="/methodology">Read the methodology</Link></p></div>
  </div>;
}

function Certificate({ result }: { result: Result }) {
  return <section id="certificate" className="card certificate stack"><Award size={36} /><h2>Practice completion</h2><p>{brand.name} records completion of the 12-question practice assessment on {date(result.completedAt)}.</p><small>Personal completion record · No public verification</small><div><button className="button secondary" onClick={() => window.print()}>Print or save PDF</button></div></section>;
}

export function Results({ dashboard = false }: { dashboard?: boolean }) {
  const [results, setResults] = useState<Result[] | null>(null);
  const [selected, setSelected] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => { setResults(readResults()); }, []);
  const result = results?.find(item => item.id === selected) ?? results?.[0];
  const nav = [[LayoutDashboard, 'Overview', '#overview'], [Brain, 'Cognitive profile', '#profile'], [History, 'Assessment history', '#history'], [Award, 'Certificates', '#certificate'], [Settings, 'Settings', '/settings']] as const;

  if (!results) return <p role="status">Loading results…</p>;
  return <div className={dashboard ? 'dashboard-grid' : 'stack'}>
    {dashboard && <nav aria-label="Dashboard" className="dashboard-nav">{nav.filter(([, , href]) => result || href === '/settings').map(([Icon, label, href]) => <Link key={href} href={href}><Icon size={17} />{label}</Link>)}<Link href="/training">Brain training</Link><Link href="/courses">Courses</Link><Link href="/help">Help and support</Link></nav>}
    <div className="stack">
      {result ? <><Summary result={result} />
        <section id="history" className="card stack"><h3>Assessment history</h3><label className="field">Choose an attempt<select value={result.id} onChange={event => setSelected(event.target.value)}>{results.map(item => <option key={item.id} value={item.id}>{date(item.completedAt)} · {new Date(item.completedAt).toLocaleTimeString()}</option>)}</select></label></section>
        <Certificate result={result} />
      </> : <div className="card stack"><h2>No practice results yet</h2><p>Complete an assessment to see your performance and save a completion record.</p><StartButton /></div>}
      <div className="card stack"><h3>Data on this device</h3><p>Guest attempts and results are stored in this browser.</p>{confirmClear ? <div className="actions"><button className="button secondary" onClick={() => setConfirmClear(false)}>Cancel</button><button className="button primary" onClick={() => { localStorage.removeItem(historyKey); localStorage.removeItem(attemptKey); setResults([]); setConfirmClear(false); }}>Delete local assessment data</button></div> : <button className="button secondary" onClick={() => setConfirmClear(true)}>Clear local assessment data</button>}</div>
    </div>
  </div>;
}
