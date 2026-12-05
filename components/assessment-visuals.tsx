import type { Question } from '../lib/assessment';

export function Shape({ name, size = 28 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
    {name === 'Circle' && <circle cx="14" cy="14" r="10" />}
    {name === 'Square' && <rect x="4" y="4" width="20" height="20" rx="3" />}
    {name === 'Triangle' && <path d="M14 3L26 24H2Z" />}
    {name === 'Diamond' && <path d="M14 1L27 14L14 27L1 14Z" />}
  </svg>;
}

export function DiagramTile({ kind, value }: { kind: NonNullable<Question['diagram']>['kind']; value: number }) {
  return <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'frame' && (value === 3
      ? <><circle cx="32" cy="32" r="21" /><circle cx="32" cy="32" r="13" /></>
      : Array.from({ length: value + 1 }, (_, index) => <rect key={index} x={10 + index * 7} y={10 + index * 7} width={44 - index * 14} height={44 - index * 14} rx="3" />))}
    {kind === 'arrow' && <path d="M32 49V15M21 26L32 15L43 26" transform={`rotate(${value * 90} 32 32)`} />}
    {kind === 'beads' && <>
      <path d="M32 7L57 32L32 57L7 32Z" />
      <circle cx={[32, 43, 32, 21][value]} cy={[21, 32, 43, 32][value]} r="4" fill="currentColor" />
    </>}
    {kind === 'bars' && Array.from({ length: value + 2 }, (_, index) => {
      const x = 32 + (index - (value + 1) / 2) * 9;
      return <path key={index} d={`M${x} 13V51`} />;
    })}
    {kind === 'rays' && <>
      <circle cx="12" cy="32" r="3" fill="currentColor" />
      {[-1, 0, 1].map(ray => <path key={ray} d={`M18 32L55 ${32 + ray * (6 + value * 6)}`} />)}
    </>}
    {kind === 'wave' && <path d={[
      'M8 42Q32 7 56 42', 'M8 22Q32 57 56 22', 'M8 47C28 47 34 17 56 17', 'M8 32H56',
    ][value]} />}
  </svg>;
}

export function QuestionVisual({ question }: { question: Question }) {
  if (question.diagram) {
    const { kind, tiles, labels } = question.diagram;
    return <div className="diagram-puzzle" role="img" aria-label={'Tiles in reading order: ' + tiles.map(tile => labels[tile]).join(', ') + ', missing tile.'}>
      {tiles.map((tile, index) => <span key={index}><DiagramTile kind={kind} value={tile} /></span>)}
      <span className="diagram-missing" aria-hidden="true">?</span>
    </div>;
  }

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
