'use client';

import { useState } from 'react';
import { Brain, ChartNoAxesColumnIncreasing, Check, Ellipsis } from 'lucide-react';

const categories = [
  { label: 'Pattern recognition', score: 100, detail: 'Spotting relationships and predicting what comes next.' },
  { label: 'Logical reasoning', score: 80, detail: 'Drawing conclusions from the information available.' },
  { label: 'Working memory', score: 60, detail: 'Holding and using information over a short period.' },
];

export function ReportPreview() {
  const [selected, setSelected] = useState(0);
  const [showNote, setShowNote] = useState(false);
  return <div className="report-stage">
    <div className="report-card">
      <div className="report-head"><span className="report-icon"><ChartNoAxesColumnIncreasing size={20} /></span><div><strong>Cognitive report</strong><small>Assessment overview</small></div><span className="sample">Illustrative sample</span></div>
      <div className="score-box">
        <div className="score-top"><div><small>Sample practice score</small><div className="score">24 <small>of 30 correct</small></div></div><button className="icon-button" aria-label="Explain sample score" aria-expanded={showNote} onClick={() => setShowNote(!showNote)}><Ellipsis size={20} /></button></div>
        <div className="sample-score-grid" aria-hidden="true">
          {Array.from({ length: 30 }, (_, index) => <span key={index} className={index < 24 ? 'is-correct' : undefined} />)}
        </div>
        {showNote && <p className="chart-note">Each square represents one cognitive question. The blue squares represent correct answers.</p>}
      </div>
      <div className="profile">
        <div className="profile-title"><Brain size={16} /> <strong>Cognitive profile</strong></div>
        {categories.map((category, index) => <button type="button" className="bar-row" key={category.label} onClick={() => setSelected(index)} aria-pressed={index === selected}>
          <span>{category.label}{index === selected && <Check size={13} />}<b>{category.score}%</b></span><span className="track"><span style={{ width: category.score + '%' }} /></span>
        </button>)}
        <small aria-live="polite">{categories[selected].detail}</small>
      </div>
    </div>
  </div>;
}
