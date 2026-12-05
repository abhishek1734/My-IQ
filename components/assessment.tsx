'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3 } from 'lucide-react';
import { Logo } from './site';
import { attemptKey, historyKey, practice, questions, readResults, validAnswers, type Attempt, type Question, type Result } from '../lib/assessment';

function readAttempt(): Attempt | null {
  try {
    const draft = JSON.parse(localStorage.getItem(attemptKey) ?? 'null');
    if (!draft || typeof draft.id !== 'string' || !Number.isInteger(draft.index) ||
      draft.index < 0 || draft.index >= questions.length || !Array.isArray(draft.answers) ||
      draft.answers.length !== questions.length ||
      !questions.every((question, index) => draft.answers[index] === null ||
        (Number.isInteger(draft.answers[index]) && draft.answers[index] >= 0 && draft.answers[index] < question.options.length))) return null;
    return draft;
  } catch {
    return null;
  }
}

export function Options({ question, value, onChange }: { question: Question; value: number | null; onChange: (index: number) => void }) {
  return <fieldset className="options"><legend className="sr-only">Choose one answer</legend>{question.options.map((option, index) =>
    <label key={option} className={value === index ? 'option selected' : 'option'}>
      <input type="radio" name="answer" checked={value === index} onChange={() => onChange(index)} />{option}
    </label>)}</fieldset>;
}

export function Assessment() {
  const [phase, setPhase] = useState<'intro' | 'practice' | 'questions' | 'complete'>('intro');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [practiceAnswer, setPracticeAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [issue, setIssue] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef('intro0false');
  useEffect(() => { setAttempt(readAttempt()); }, []);
  const view = phase + (attempt?.index ?? 0) + revealed;
  useEffect(() => {
    if (previousView.current !== view && phase !== 'intro') heading.current?.focus();
    previousView.current = view;
  }, [view, phase]);

  const question = attempt ? questions[attempt.index] : null;

  function save(next: Attempt) {
    setAttempt(next);
    try { localStorage.setItem(attemptKey, JSON.stringify(next)); setIssue(''); }
    catch { setIssue('Browser storage is unavailable. Keep this tab open to retain your current answers.'); }
  }

  function begin() {
    save({ id: crypto.randomUUID(), index: 0, answers: questions.map(() => null) });
    setPhase('questions');
  }

  function move(index: number) {
    if (!attempt) return;
    setRevealed(false);
    save({ ...attempt, index });
  }

  function finish() {
    if (!attempt || !validAnswers(attempt.answers)) {
      setIssue('Answer every question before submitting.');
      return;
    }
    const result: Result = { id: attempt.id, version: 1, completedAt: new Date().toISOString(), answers: attempt.answers };
    try {
      const previous = readResults().filter(item => item.id !== result.id);
      localStorage.setItem(historyKey, JSON.stringify([result, ...previous]));
      localStorage.removeItem(attemptKey);
      setIssue('');
      setPhase('complete');
    } catch {
      setIssue('Your browser could not save the result. Free up browser storage and try submitting again.');
    }
  }

  return <><header className="header"><div className="wrap nav-wrap"><Logo /><Link href="/" className="button secondary">Exit assessment</Link></div></header>
    <main id="main" className="assessment-page">
    {phase === 'intro' && <div className="card stack"><span className="eyebrow"><Clock3 size={15} /> About 5 minutes · {questions.length} questions</span><h1>Explore your cognitive abilities</h1><p>This untimed practice assessment covers six abilities. Choose one answer per question. You can go back and change answers before submitting.</p><p>Progress is saved in this browser. Your report shows correct answers by category.</p><div className="actions">
      {attempt && <button className="button primary" onClick={() => setPhase('questions')}>Resume assessment <ArrowRight size={16} /></button>}
      <button className={'button ' + (attempt ? 'secondary' : 'primary')} onClick={() => setPhase('practice')}>{attempt ? 'Start a new attempt' : 'Try a practice question'} <ArrowRight size={16} /></button>
    </div></div>}
    {phase === 'practice' && <div className="card stack"><span className="eyebrow">Practice question</span><h1 ref={heading} tabIndex={-1}>{practice.prompt}</h1><Options question={practice} value={practiceAnswer} onChange={value => { setPracticeAnswer(value); setShowFeedback(false); }} />
      {showFeedback && <p role="status">{practiceAnswer === practice.correct ? 'Correct. The sequence increases by two.' : 'The answer is 10. The sequence increases by two.'}</p>}
      <div className="actions"><button className="button secondary" disabled={practiceAnswer === null} onClick={() => setShowFeedback(true)}>Check answer</button><button className="button primary" onClick={begin}>{attempt ? 'Replace saved attempt' : 'Begin assessment'} <ArrowRight size={16} /></button></div>
    </div>}
    {phase === 'questions' && attempt && question && <div className="card stack">
      <div className="progress-line"><strong>Question {attempt.index + 1} of {questions.length}</strong><span>{attempt.answers.filter(answer => answer !== null).length} answered</span></div>
      <progress aria-label="Questions answered" max={questions.length} value={attempt.answers.filter(answer => answer !== null).length} />
      <span className="eyebrow">{question.category}</span>
      {question.stimulus && !revealed ? <>
        <h1 ref={heading} tabIndex={-1}>Remember this sequence</h1><p className="stimulus">{question.stimulus}</p>
        <button className="button primary" onClick={() => setRevealed(true)}>Show question <ArrowRight size={16} /></button>
      </> : <>
        <h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
        {question.pattern && <div className="shape-pattern" aria-label={question.pattern.join(', ') + ', missing shape'}>{question.pattern.map((shape, index) => <svg key={index} width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">{shape === 'Circle' ? <circle cx="14" cy="14" r="10" /> : shape === 'Square' ? <rect x="4" y="4" width="20" height="20" rx="2" /> : <path d="M14 3L26 24H2Z" />}</svg>)}<b aria-hidden="true">?</b></div>}
        <Options key={attempt.index} question={question} value={attempt.answers[attempt.index]} onChange={value => save({ ...attempt, answers: attempt.answers.map((answer, index) => index === attempt.index ? value : answer) })} />
        <div className="actions assessment-navigation"><button className="button secondary" disabled={!attempt.index} onClick={() => move(attempt.index - 1)}><ArrowLeft size={16} /> Back</button>
          {attempt.index === questions.length - 1 ? <button className="button primary" disabled={attempt.answers.includes(null)} onClick={finish}>Submit assessment</button> : <button className="button primary" disabled={attempt.answers[attempt.index] === null} onClick={() => move(attempt.index + 1)}>Continue <ArrowRight size={16} /></button>}
        </div>
      </>}
    </div>}
    {phase === 'complete' && <div className="card stack"><span className="tile-icon"><CheckCircle2 size={24} /></span><h1 ref={heading} tabIndex={-1}>Assessment complete</h1><p>Your answers are saved. Explore your practice performance and category breakdown.</p><Link className="button primary" href="/report">View your results <ArrowRight size={16} /></Link></div>}
    {issue && <p role="alert" className="error">{issue}</p>}
    </main></>;
}
