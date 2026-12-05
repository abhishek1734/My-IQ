import type { Question } from '../lib/assessment';

export function Shape({ name, size = 28 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
    {name === 'Circle' && <circle cx="14" cy="14" r="10" />}
    {name === 'Square' && <rect x="4" y="4" width="20" height="20" rx="3" />}
    {name === 'Triangle' && <path d="M14 3L26 24H2Z" />}
    {name === 'Diamond' && <path d="M14 1L27 14L14 27L1 14Z" />}
  </svg>;
}

export function QuestionVisual({ question }: { question: Question }) {
  if (question.pattern) {
    return <div className="puzzle-grid" role="img"
      aria-label={'First row: ' + question.pattern.slice(0, 4).join(', ') +
        '. Second row: ' + question.pattern.slice(4).join(', ') + ', missing shape.'}>
      {question.pattern.map((shape, index) => <span key={index}><Shape name={shape} size={33} /></span>)}
      <span className="puzzle-missing" aria-hidden="true">?</span>
    </div>;
  }

  if (!question.visual) return null;
  const clock = question.visual === 'clock';
  return <div className="direction-puzzle" aria-hidden="true"><svg viewBox="0 0 160 160" width="156" height="156">
    <circle cx="80" cy="80" r="62" fill="white" stroke="var(--border)" strokeWidth="2" />
    {clock ? <>
      <circle cx="80" cy="80" r="5" fill="var(--primary)" />
      <path d="M80 80H47" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
      <g className="direction-labels"><text x="80" y="38">12</text><text x="126" y="85">3</text><text x="80" y="130">6</text><text x="34" y="85">9</text></g>
    </> : <>
      <path d="M61 103L80 48L99 103L80 93Z" fill="var(--primary)" />
      <g className="direction-labels"><text x="80" y="37">N</text><text x="126" y="85">E</text><text x="80" y="131">S</text><text x="34" y="85">W</text></g>
    </>}
  </svg></div>;
}
