'use client';

import { useState } from 'react';
import { Brain, ChartNoAxesColumnIncreasing, Check, Ellipsis } from 'lucide-react';

const categories = [
  { label: 'Pattern recognition', score: 94, detail: 'Spotting relationships and predicting what comes next.' },
  { label: 'Logical reasoning', score: 86, detail: 'Drawing conclusions from the information available.' },
  { label: 'Working memory', score: 72, detail: 'Holding and using information over a short period.' },
];

export function ReportPreview() {
  const [selected, setSelected] = useState(0);
  const [showNote, setShowNote] = useState(false);
  return <div className="report-stage">
    <div className="report-card">
      <div className="report-head"><span className="report-icon"><ChartNoAxesColumnIncreasing size={20} /></span><div><strong>Cognitive report</strong><small>Assessment overview</small></div><span className="sample">Illustrative sample</span></div>
      <div className="score-box">
        <div className="score-top"><div><small>Sample IQ score</small><div className="score">120</div></div><button className="icon-button" aria-label="Explain sample score" aria-expanded={showNote} onClick={() => setShowNote(!showNote)}><Ellipsis size={20} /></button></div>
        <svg className="curve" viewBox="0 0 420 104" role="img" aria-label="Illustrative bell curve with sample score 120 to the right of center">
          <path d="M2 89 C95 89 124 13 210 13 S320 89 418 89 L418 89 H2Z" fill="var(--light)" />
          <path d="M2 89 C95 89 124 13 210 13 S320 89 418 89" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
          <g>
            <path d="M302 56V89" stroke="var(--primary)" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="302" cy="56" r="5" fill="var(--primary)" stroke="white" strokeWidth="2" />
          </g>
          <path d="M2 89H418" stroke="var(--border)" />
        </svg>
        <div className="axis" aria-hidden="true"><span>55</span><span>70</span><span>85</span><span>100</span><span>115</span><span>130</span><span>145</span></div>
        {showNote && <p className="chart-note">The curve and score are demonstration data. They do not describe your practice results.</p>}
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
