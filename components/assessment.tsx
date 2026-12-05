'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type Ref } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3 } from 'lucide-react';
import { Logo } from './site';
import { MotionEntrance } from './motion-entrance';
import { attemptKey, historyKey, practice, questions, readResults, validAnswers, type Attempt, type Question, type Result } from '../lib/assessment';

function readAttempt(): Attempt | null {
  try {
    const draft = JSON.parse(localStorage.getItem(attemptKey) ?? 'null');
    if (!draft || typeof draft.id !== 'string' || !Number.isInteger(draft.index) ||
      draft.index < 0 || draft.index >= questions.length || !Array.isArray(draft.answers) ||
      draft.answers.length !== questions.length ||
      !questions.every((question, index) => draft.answers[index] === null ||
        (Number.isInteger(draft.answers[index]) && draft.answers[index] >= 0 && draft.answers[index] < question.options.length))) return null;
    const elapsedMs = Number.isFinite(draft.elapsedMs) && draft.elapsedMs >= 0 ? draft.elapsedMs : 0;
    return { ...draft, elapsedMs };
  } catch {
    return null;
  }
}

function elapsedTime(clock: { accumulatedMs: number; startedAt: number | null }) {
  return clock.accumulatedMs + (clock.startedAt === null ? 0 : performance.now() - clock.startedAt);
}

export function Options({ question, value, onChange }: { question: Question; value: number | null; onChange: (index: number) => void }) {
  return <fieldset className="options"><legend className="sr-only">Choose one answer</legend>{question.options.map((option, index) =>
    <label key={option} className={value === index ? 'option selected' : 'option'}>
      <input type="radio" name="answer" checked={value === index} onChange={() => onChange(index)} />{option}
    </label>)}</fieldset>;
}

const memoryDuration = 5;

function MemorySequence({ stimulus, heading, reveal }: {
  stimulus: string;
  heading: Ref<HTMLHeadingElement>;
  reveal: (value: true) => void;
}) {
  const [remaining, setRemaining] = useState(memoryDuration);
  const [untimed, setUntimed] = useState(false);
  const items = stimulus.split(' · ');
  const isNumberSequence = items.every(item => /^\d+$/.test(item));

  useEffect(() => {
    if (untimed) return;
    const deadline = performance.now() + memoryDuration * 1000;
    const interval = window.setInterval(() => {
      setRemaining(Math.max(1, Math.ceil((deadline - performance.now()) / 1000)));
    }, 100);
    const timeout = window.setTimeout(() => reveal(true), memoryDuration * 1000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [reveal, untimed]);

  return <div className="memory-question stack">
    <h1 ref={heading} tabIndex={-1}>Memorize this {isNumberSequence ? 'number' : 'word'} sequence</h1>
    <div className="memory-panel">
      <ol className="memory-sequence" aria-label={isNumberSequence ? 'Number sequence' : 'Word sequence'}>
        {items.map((item, index) => <li key={index} className={isNumberSequence ? 'number-tile' : undefined}>{item}</li>)}
      </ol>
      {!untimed && <div className="memory-track" aria-hidden="true"><span style={{ animationDuration: memoryDuration + 's' }} /></div>}
    </div>
    {!untimed && <p className="memory-countdown" role="timer" aria-label="Sequence countdown">Disappears in <strong>{remaining}</strong> {remaining === 1 ? 'second' : 'seconds'}</p>}
    <div className="memory-actions">
      {!untimed && <button className="text-link" type="button" onClick={() => setUntimed(true)}>Keep sequence visible</button>}
      <button key={untimed ? 'untimed' : 'timed'} autoFocus={untimed} className={untimed ? 'button primary' : 'text-link'} type="button" onClick={() => reveal(true)}>Show question <ArrowRight size={16} /></button>
    </div>
  </div>;
}

export function Assessment() {
  const [phase, setPhase] = useState<'intro' | 'practice' | 'questions' | 'complete'>('intro');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [practiceAnswer, setPracticeAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [issue, setIssue] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const draftRef = useRef<Attempt | null>(null);
  const pauseClock = useRef<(() => void) | null>(null);
  const clock = useRef({ accumulatedMs: 0, startedAt: null as number | null });
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef('intro0false');
  useEffect(() => {
    const draft = readAttempt();
    draftRef.current = draft;
    setAttempt(draft);
  }, []);

  useEffect(() => {
    const draft = draftRef.current;
    if (phase !== 'questions' || !draft) return;

    const attemptId = draft.id;
    const time = clock.current;
    time.accumulatedMs = draft.elapsedMs;
    time.startedAt = document.hidden ? null : performance.now();

    function displayTime() {
      setElapsedSeconds(Math.floor(elapsedTime(time) / 1000));
    }

    function pause() {
      time.accumulatedMs = elapsedTime(time);
      time.startedAt = null;
      try {
        const saved = readAttempt();
        if (saved?.id === attemptId && time.accumulatedMs > saved.elapsedMs) {
          localStorage.setItem(attemptKey, JSON.stringify({ ...saved, elapsedMs: time.accumulatedMs }));
        }
      } catch { /* Answer saves report storage failures. */ }
    }

    function resume() {
      if (!document.hidden && time.startedAt === null) time.startedAt = performance.now();
    }

    function handleVisibility() {
      if (document.hidden) pause();
      else resume();
      displayTime();
    }

    pauseClock.current = pause;
    displayTime();
    const interval = window.setInterval(displayTime, 250);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    return () => {
      pauseClock.current = null;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', resume);
      pause();
    };
  }, [phase]);
  const view = phase + (attempt?.index ?? 0) + revealed;
  useEffect(() => {
    if (previousView.current !== view && phase !== 'intro') heading.current?.focus();
    previousView.current = view;
  }, [view, phase]);

  const question = attempt ? questions[attempt.index] : null;
  const answered = attempt?.answers.filter(answer => answer !== null).length ?? 0;
  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const seconds = String(elapsedSeconds % 60).padStart(2, '0');

  function save(next: Attempt) {
    if (phase === 'questions') next = { ...next, elapsedMs: elapsedTime(clock.current) };
    draftRef.current = next;
    setAttempt(next);
    try { localStorage.setItem(attemptKey, JSON.stringify(next)); setIssue(''); }
    catch { setIssue('Browser storage is unavailable. Keep this tab open to retain your current answers.'); }
  }

  function begin() {
    save({ id: crypto.randomUUID(), index: 0, elapsedMs: 0, answers: questions.map(() => null) });
    setPhase('questions');
  }

  function move(index: number) {
    if (!attempt) return;
    setRevealed(false);
    save({ ...attempt, index });
  }

  function finish(attempt: Attempt, answers: number[]) {
    const result: Result = { id: attempt.id, version: 1, completedAt: new Date().toISOString(), answers };
    try {
      const previous = readResults().filter(item => item.id !== result.id);
      localStorage.setItem(historyKey, JSON.stringify([result, ...previous]));
      localStorage.removeItem(attemptKey);
      draftRef.current = null;
      setIssue('');
      setPhase('complete');
    } catch {
      setIssue('Your browser could not save the result. Free up browser storage, then tap your answer again.');
    }
  }

  function answerQuestion(value: number) {
    const current = draftRef.current;
    if (!current || current.index !== attempt?.index) return;

    const answers = current.answers.map((answer, index) => index === current.index ? value : answer);
    if (current.index === questions.length - 1 && validAnswers(answers)) {
      save({ ...current, answers });
      finish(current, answers);
      return;
    }

    const nextIndex = current.index < questions.length - 1 ? current.index + 1 : answers.indexOf(null);
    setRevealed(false);
    save({ ...current, answers, index: nextIndex });
  }


  return <div className="assessment-layout"><header className="header"><div className="wrap nav-wrap assessment-nav">
    <Logo />
    <div className="assessment-header-actions">
      {phase === 'questions' && <div className="assessment-stats">
        <span className="assessment-count" aria-live="polite" aria-atomic="true">
          <span className="sr-only">{answered} of {questions.length} questions answered</span>
          <span aria-hidden="true"><strong>{answered}</strong> / {questions.length}</span>
        </span>
        <span className="assessment-timer" role="timer" aria-label="Elapsed time">
          <Clock3 size={15} aria-hidden="true" />{minutes}:{seconds}
        </span>
      </div>}
      <Link href="/" className="assessment-exit" onNavigate={() => pauseClock.current?.()}><span>Exit</span><span className="sr-only"> assessment</span></Link>
    </div>
    </div></header>
    <main id="main" className="assessment-page">
    {phase === 'intro' && <div className="card stack"><span className="eyebrow"><Clock3 size={15} /> About 5 minutes · {questions.length} questions</span><h1>Explore your cognitive abilities</h1><p>This practice assessment covers six abilities and has no time limit. Tap an answer to move on. You can go back to change an answer before the last question submits your attempt.</p><p>Memory sequences disappear after {memoryDuration} seconds unless you choose to keep them visible. This browser saves your progress and elapsed time.</p><div className="actions">
      {attempt && <button className="button primary" onClick={() => setPhase('questions')}>Resume assessment <ArrowRight size={16} /></button>}
      <button className={'button ' + (attempt ? 'secondary' : 'primary')} onClick={() => setPhase('practice')}>{attempt ? 'Start a new attempt' : 'Try a practice question'} <ArrowRight size={16} /></button>
    </div></div>}
    {phase === 'practice' && <div className="card stack"><span className="eyebrow">Practice question</span><h1 ref={heading} tabIndex={-1}>{practice.prompt}</h1><Options question={practice} value={practiceAnswer} onChange={value => { setPracticeAnswer(value); setShowFeedback(false); }} />
      {showFeedback && <p role="status">{practiceAnswer === practice.correct ? 'Correct. The sequence increases by two.' : 'The answer is 10. The sequence increases by two.'}</p>}
      <div className="actions"><button className="button secondary" disabled={practiceAnswer === null} onClick={() => setShowFeedback(true)}>Check answer</button><button className="button primary" onClick={begin}>{attempt ? 'Replace saved attempt' : 'Begin assessment'} <ArrowRight size={16} /></button></div>
    </div>}
    {phase === 'questions' && attempt && question && <div className="card assessment-card stack">
      <div className="assessment-progress">
        <strong>Question {attempt.index + 1} of {questions.length}</strong>
        <div className="assessment-progress-track" role="progressbar" aria-label="Questions answered"
          aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answered}>
          <span style={{ width: 100 * answered / questions.length + '%' }} />
        </div>
      </div>
      <MotionEntrance key={view} className="stack" quick>
      <span className="eyebrow">{question.category}</span>
      {question.stimulus && !revealed ? <MemorySequence stimulus={question.stimulus} heading={heading} reveal={setRevealed} /> : <>
        <h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
        {question.pattern && <div className="shape-pattern" role="img" aria-label={question.pattern.join(', ') + ', missing shape'}>{question.pattern.map((shape, index) => <svg key={index} width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">{shape === 'Circle' ? <circle cx="14" cy="14" r="10" /> : shape === 'Square' ? <rect x="4" y="4" width="20" height="20" rx="2" /> : <path d="M14 3L26 24H2Z" />}</svg>)}<b aria-hidden="true">?</b></div>}
        <div className="options" role="group" aria-label="Choose one answer">
          {question.options.map((option, index) => <button type="button" key={option}
            className={attempt.answers[attempt.index] === index ? 'option assessment-option selected' : 'option assessment-option'}
            onClick={() => answerQuestion(index)}>
            <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
            <span>{option}</span>
            {attempt.answers[attempt.index] === index && <span className="sr-only">Previous answer</span>}
            <ArrowRight className="option-arrow" size={17} aria-hidden="true" />
          </button>)}
        </div>
      </>}
      <div className="assessment-navigation">
        <button className="button secondary" disabled={!attempt.index} onClick={() => move(attempt.index - 1)}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>
      </MotionEntrance>
    </div>}
    {phase === 'complete' && <div className="card stack"><span className="tile-icon"><CheckCircle2 size={24} /></span><h1 ref={heading} tabIndex={-1}>Assessment complete</h1><p>Your answers are saved. Explore your practice performance and category breakdown.</p><Link className="button primary" href="/report">View your results <ArrowRight size={16} /></Link></div>}
    {issue && <p role="alert" className="error">{issue}</p>}
    </main></div>;
}
