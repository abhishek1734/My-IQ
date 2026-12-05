'use client';

import { useState } from 'react';

export function Training({ exercises }: { exercises: ReadonlyArray<{ title: string; prompt: string; answer: string; explanation: string }> }) {
  return <div className="cards three">{exercises.map(item => <Exercise key={item.title} {...item} />)}</div>;
}

function Exercise({ title, prompt, answer, explanation }: { title: string; prompt: string; answer: string; explanation: string }) {
  const [sequenceVisible, setSequenceVisible] = useState(false);
  const [entry, setEntry] = useState('');
  const [feedback, setFeedback] = useState('');
  const [stimulus, question] = prompt.includes('|') ? prompt.split('|') : ['', prompt];
  return <article className="card stack"><h3>{title}</h3>
    {stimulus && <><button className="button secondary" onClick={() => setSequenceVisible(!sequenceVisible)} aria-expanded={sequenceVisible}>{sequenceVisible ? 'Hide sequence' : 'Show sequence'}</button>{sequenceVisible && <p>{stimulus}</p>}</>}
    <p>{question}</p><form className="stack" onSubmit={event => { event.preventDefault(); setFeedback((entry.trim().toLowerCase() === answer ? 'Correct. ' : 'The answer is ' + answer + '. ') + explanation); }}>
      <label className="field">Your answer<input required value={entry} onChange={event => { setEntry(event.target.value); setFeedback(''); }} /></label>
      <button className="button primary" disabled={!entry.trim()}>Check answer</button>
    </form><div role="status">{feedback}</div></article>;
}
