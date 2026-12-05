'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type Ref } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Clock3, Flag, Sparkles, Zap } from 'lucide-react';
import { Logo } from './site';
import { MotionEntrance } from './motion-entrance';
import { QuestionVisual, Shape } from './assessment-visuals';
import { ageRanges, educationLevels, assessmentMilestones, attemptKey, historyKey, practice, questions, readResults, validAnswers, type Attempt, type Background, type Question, type Result } from '../lib/assessment';

const milestones = assessmentMilestones(questions.length);
const delayedMemoryIndex = questions.length - 3;
const recallStimulus = questions.at(-1)?.stimulus;
type Notice = { title: string; message: string; action?: 'resume' | 'exit' };

function readAttempt(): Attempt | null {
  try {
    const draft = JSON.parse(localStorage.getItem(attemptKey) ?? 'null');
    if (!draft || typeof draft.id !== 'string' || !Number.isInteger(draft.index) ||
      draft.index < 0 || draft.index >= questions.length || !Array.isArray(draft.answers) ||
      draft.answers.length !== questions.length ||
      !questions.every((question, index) => draft.answers[index] === null ||
        (Number.isInteger(draft.answers[index]) && draft.answers[index] >= 0 && draft.answers[index] < question.options.length))) return null;
    const elapsedMs = Number.isFinite(draft.elapsedMs) && draft.elapsedMs >= 0 ? draft.elapsedMs : 0;
    const backgroundStep = validAnswers(draft.answers) && (draft.backgroundStep === 'age' || draft.backgroundStep === 'education')
      ? draft.backgroundStep : undefined;
    const answered = draft.answers.filter((value: number | null) => value !== null).length;
    const milestone = !backgroundStep && milestones.includes(draft.milestone) && draft.milestone === answered
      ? draft.milestone : undefined;
    const background = {
      age: ageRanges.find(item => item === draft.background?.age),
      education: educationLevels.find(item => item === draft.background?.education),
    };
    return { ...draft, elapsedMs, backgroundStep, milestone, background, memorySeen: draft.memorySeen === true };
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

function MemorySequence({ stimulus, heading, reveal, delayed = false }: {
  stimulus: string;
  heading: Ref<HTMLHeadingElement>;
  reveal: (value: true) => void;
  delayed?: boolean;
}) {
  const [remaining, setRemaining] = useState(memoryDuration);
  const [untimed, setUntimed] = useState(delayed);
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
    {delayed && <p>You’ll recall it after the next two questions.</p>}
    <div className="memory-panel">
      <ol className="memory-sequence" aria-label={isNumberSequence ? 'Number sequence' : 'Word sequence'}>
        {items.map((item, index) => <li key={index} className={isNumberSequence ? 'number-tile' : undefined}>{item}</li>)}
      </ol>
      {!untimed && <div className="memory-track" aria-hidden="true"><span style={{ animationDuration: memoryDuration + 's' }} /></div>}
    </div>
    {!untimed && <p className="memory-countdown" role="timer" aria-label="Sequence countdown">Disappears in <strong>{remaining}</strong> {remaining === 1 ? 'second' : 'seconds'}</p>}
    <div className="memory-actions">
      {!untimed && <button className="text-link" type="button" onClick={() => setUntimed(true)}>Keep sequence visible</button>}
      <button key={untimed ? 'untimed' : 'timed'} autoFocus={untimed} className={untimed ? 'button primary' : 'text-link'} type="button" onClick={() => reveal(true)}>{delayed ? "I’ve memorized it" : "Show question"} <ArrowRight size={16} /></button>
    </div>
  </div>;
}

function AnswerButtons({ options, onAnswer, selected, visual = false }: {
  options: readonly string[]; onAnswer: (index: number) => void; selected?: number | null; visual?: boolean;
}) {
  return <div className={visual ? 'options visual-options' : 'options'} role="group" aria-label="Choose one answer">
    {options.map((option, index) => <button type="button" key={option}
      className={selected === index ? 'option assessment-option selected' : 'option assessment-option'}
      onClick={() => onAnswer(index)}>
      <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
      {visual && <span className="visual-answer-shape"><Shape name={option} size={30} /></span>}
      <span className={visual ? 'sr-only' : undefined}>{option}</span>
      {selected === index && <span className="sr-only">Previous answer</span>}
      {!visual && <ArrowRight className="option-arrow" size={17} aria-hidden="true" />}
    </button>)}
  </div>;
}

export function Assessment() {
  const [phase, setPhase] = useState<'intro' | 'practice' | 'questions' | 'complete'>('intro');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [practiceAnswer, setPracticeAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [issue, setIssue] = useState<Notice | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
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
    if (!draft) {
      try {
        if (localStorage.getItem(attemptKey) && localStorage.getItem(attemptKey) !== 'null') {
          setIssue({ title: 'Saved assessment is incomplete', message: 'This browser couldn’t read the saved attempt. You can start a new assessment.' });
        }
      } catch { /* A failed write is shown when starting. */ }
    }
  }, []);

  useEffect(() => {
    if (issue && !dialog.current?.open) dialog.current?.showModal();
    else if (!issue && dialog.current?.open) dialog.current.close();
  }, [issue]);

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
  const showDelayedMemory = Boolean(recallStimulus && attempt?.index === delayedMemoryIndex && !attempt.memorySeen && !attempt.backgroundStep);
  const view = [phase, attempt?.index, revealed, attempt?.milestone, attempt?.backgroundStep, showDelayedMemory].join(':');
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
    try { localStorage.setItem(attemptKey, JSON.stringify(next)); setIssue(null); }
    catch { setIssue({ title: 'Progress couldn’t be saved', message: 'Browser storage is unavailable. Keep this tab open while you answer to retain your progress.' }); }
  }

  function begin() {
    save({ id: crypto.randomUUID(), index: 0, elapsedMs: 0, answers: questions.map(() => null) });
    setPhase('questions');
  }

  function move(index: number) {
    if (!attempt) return;
    setRevealed(false);
    save({ ...attempt, index, milestone: undefined, backgroundStep: undefined });
  }

  function finish(attempt: Attempt, answers: number[]) {
    const result: Result = { id: attempt.id, version: 1, completedAt: new Date().toISOString(), answers, background: attempt.background };
    try {
      const previous = readResults().filter(item => item.id !== result.id);
      localStorage.setItem(historyKey, JSON.stringify([result, ...previous]));
      localStorage.removeItem(attemptKey);
      draftRef.current = null;
      setIssue(null);
      setPhase('complete');
    } catch {
      setIssue({ title: 'Result couldn’t be saved', message: 'Your answers are still in this tab. Free up browser storage and try again.' });
    }
  }

  function answerQuestion(value: number) {
    const current = draftRef.current;
    if (!current || current.index !== attempt?.index) return;

    const answers = current.answers.map((answer, index) => index === current.index ? value : answer);
    const count = answers.filter(answer => answer !== null).length;
    if (validAnswers(answers)) {
      save({ ...current, answers, milestone: undefined, backgroundStep: 'age' });
      return;
    }

    if (current.index === questions.length - 1) {
      save({ ...current, answers });
      setIssue({ title: 'Assessment incomplete', message: 'Some answers are missing. Pick up at the first unanswered question to keep your progress.', action: 'resume' });
      return;
    }

    const milestone = count > answered && milestones.includes(count) ? count : undefined;
    setRevealed(false);
    save({ ...current, answers, index: current.index + 1, milestone });
  }

  function answerBackground(value?: Background['age'] | Background['education']) {
    const current = draftRef.current;
    if (!current || !validAnswers(current.answers)) {
      setIssue({ title: 'Assessment incomplete', message: 'Answer the remaining questions before opening your report.', action: 'resume' });
      return;
    }
    if (current.backgroundStep !== attempt?.backgroundStep) return;
    if (current.backgroundStep === 'age') {
      const age = ageRanges.find(item => item === value);
      save({ ...current, backgroundStep: 'education', background: { ...current.background, age } });
      return;
    }
    const education = educationLevels.find(item => item === value);
    const next = { ...current, background: { ...current.background, education } };
    save(next);
    finish(next, current.answers);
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
      {phase === 'questions'
        ? <button className="assessment-exit" aria-label="Exit assessment" onClick={() => setIssue({ title: 'Leave the assessment?', message: 'You can resume from your saved progress in this browser.', action: 'exit' })}>Exit</button>
        : <Link href="/" className="assessment-exit" aria-label="Exit assessment">Exit</Link>}
    </div>
    </div>
    {phase === 'questions' && <div className="assessment-progress-track nav-progress" role="progressbar" aria-label="Questions answered"
      aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answered}>
      <span style={{ width: 100 * answered / questions.length + '%' }} />
    </div>}
    </header>
    <main id="main" className="assessment-page">
    {phase === 'intro' && <div className="card stack"><span className="eyebrow"><Clock3 size={15} /> About 5 minutes · {questions.length} questions</span><h1>Explore your cognitive abilities</h1><p>This practice assessment covers six abilities and has no time limit. Tap an answer to move on. You can go back to change an answer before you finish. Two optional background questions follow the scored questions.</p><p>Memory sequences disappear after {memoryDuration} seconds unless you choose to keep them visible. This browser saves your progress and elapsed time.</p><div className="actions">
      {attempt && <button className="button primary" onClick={() => setPhase('questions')}>Resume assessment <ArrowRight size={16} /></button>}
      <button className={'button ' + (attempt ? 'secondary' : 'primary')} onClick={() => setPhase('practice')}>{attempt ? 'Start a new attempt' : 'Try a practice question'} <ArrowRight size={16} /></button>
    </div></div>}
    {phase === 'practice' && <div className="card stack"><span className="eyebrow">Practice question</span><h1 ref={heading} tabIndex={-1}>{practice.prompt}</h1><Options question={practice} value={practiceAnswer} onChange={value => { setPracticeAnswer(value); setShowFeedback(false); }} />
      {showFeedback && <p role="status">{practiceAnswer === practice.correct ? 'Correct. The sequence increases by two.' : 'The answer is 10. The sequence increases by two.'}</p>}
      <div className="actions"><button className="button secondary" disabled={practiceAnswer === null} onClick={() => setShowFeedback(true)}>Check answer</button><button className="button primary" onClick={begin}>{attempt ? 'Replace saved attempt' : 'Begin assessment'} <ArrowRight size={16} /></button></div>
    </div>}
    {phase === 'questions' && attempt && question && <div className="card assessment-card stack">
      <MotionEntrance key={view} className="stack" quick>
      {attempt.milestone ? <section className="assessment-milestone stack">
        <span className="eyebrow">{answered} of {questions.length} answered</span>
        <h1 ref={heading} tabIndex={-1}>{answered >= milestones.at(-1)! ? 'You’re nearly there' : answered >= questions.length / 2 ? 'You’ve reached the halfway point' : 'You’re off to a strong start'}</h1>
        <div className="milestone-meter" aria-hidden="true" style={{ backgroundImage: `conic-gradient(var(--primary) ${100 * answered / questions.length}%, #dce8fb 0)` }}>
          <div>{answered >= milestones.at(-1)! ? <Flag size={26} /> : answered >= questions.length / 2 ? <Sparkles size={26} /> : <Zap size={26} />}
            <strong>{Math.round(100 * answered / questions.length)}%</strong>
          </div>
        </div>
        <p>{questions.length - answered} questions to go. Take them at your own pace.</p>
        <button className="button primary" onClick={() => save({ ...attempt, milestone: undefined })}>Continue assessment <ArrowRight size={16} /></button>
      </section> : attempt.backgroundStep ? <section className="assessment-background stack">
        <span className="eyebrow">Optional background · {attempt.backgroundStep === 'age' ? '1' : '2'} of 2</span>
        <h1 ref={heading} tabIndex={-1}>{attempt.backgroundStep === 'age' ? 'What is your age range?' : 'What is your highest level of education?'}</h1>
        <p>Your choice stays in this browser and doesn’t affect your score.</p>
        <AnswerButtons options={attempt.backgroundStep === 'age' ? ageRanges : educationLevels}
          onAnswer={index => answerBackground(attempt.backgroundStep === 'age' ? ageRanges[index] : educationLevels[index])} />
        <button className="text-link" onClick={() => answerBackground()}>Skip question <ArrowRight size={16} /></button>
      </section> : <>
        <div className="assessment-question-meta"><strong>{showDelayedMemory ? 'Memory preview' : `Question ${attempt.index + 1} of ${questions.length}`}</strong><span className="eyebrow">{showDelayedMemory ? 'Working memory' : question.category}</span></div>
        {showDelayedMemory && recallStimulus ? <MemorySequence stimulus={recallStimulus} heading={heading} delayed
          reveal={() => save({ ...attempt, memorySeen: true })} /> :
          question.stimulus && !revealed && !(attempt.index === questions.length - 1 && attempt.memorySeen)
          ? <MemorySequence stimulus={question.stimulus} heading={heading} reveal={setRevealed} /> : <>
          <h1 ref={heading} tabIndex={-1}>{question.prompt}</h1>
          <div className={question.pattern || question.visual ? 'visual-question' : undefined}>
            <QuestionVisual question={question} />
            <AnswerButtons options={question.options} onAnswer={answerQuestion} selected={attempt.answers[attempt.index]} visual={Boolean(question.pattern)} />
          </div>
        </>}
        <div className="assessment-navigation">
          <button className="button secondary" disabled={!attempt.index} onClick={() => move(attempt.index - 1)}>
            <ArrowLeft size={16} /> Back
          </button>
        </div>
      </>}
      </MotionEntrance>
    </div>}
    {phase === 'complete' && <div className="card stack"><span className="tile-icon"><CheckCircle2 size={24} /></span><h1 ref={heading} tabIndex={-1}>Assessment complete</h1><p>Your answers are saved. Explore your practice performance and category breakdown.</p><Link className="button primary" href="/report">View your results <ArrowRight size={16} /></Link></div>}
    <dialog ref={dialog} className="assessment-dialog" aria-labelledby="assessment-notice-title"
      aria-describedby="assessment-notice-message" onCancel={event => { event.preventDefault(); setIssue(null); }}>
      {issue && <>
        <span className="tile-icon"><CircleAlert size={22} aria-hidden="true" /></span>
        <h2 id="assessment-notice-title">{issue.title}</h2>
        <p id="assessment-notice-message">{issue.message}</p>
        <div className="actions">
          {issue.action === 'resume' && <button className="button primary" onClick={() => {
            const index = draftRef.current?.answers.indexOf(null) ?? -1;
            if (index >= 0) move(index);
            setIssue(null);
          }}>Resume questions</button>}
          <button className={issue.action ? 'button secondary' : 'button primary'} onClick={() => setIssue(null)}>
            {issue.action === 'exit' ? 'Keep going' : 'Dismiss'}
          </button>
          {issue.action === 'exit' && <Link href="/" className="button primary" onNavigate={() => pauseClock.current?.()}>Exit assessment</Link>}
        </div>
      </>}
    </dialog>
    </main></div>;
}
