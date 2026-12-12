'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type Ref } from 'react';
import { ArrowRight, CheckCircle2, CircleAlert, Clock3, Flag, Gauge, Sparkles } from 'lucide-react';
import { Logo } from './site';
import { MotionSequence } from './motion-entrance';
import { DiagramTile, QuestionVisual, Shape } from './assessment-visuals';
import { ageRanges, agreementChoices, educationLevels, assessmentMilestones, attemptKey, historyKey, isAssessmentVersion, latestAssessmentVersion, openingWord, questionForAttempt, questionSet, readResults, reflections, validAnswers, type Attempt, type Background, type Question, type Result } from '../lib/assessment';

type Notice = { title: string; message: string; action?: 'resume' | 'exit' | 'restart' };
const fastAnswerAverageMs = 10_000;

function PaceIllustration({ fast, progress }: { fast: boolean; progress: number }) {
  const reducedMotion = useReducedMotion();
  const Icon = fast ? Gauge : Sparkles;

  return <div className="pace-illustration" data-pace={fast ? 'fast' : 'steady'} aria-hidden="true">
    <motion.div className="pace-icon" initial={reducedMotion ? false : { opacity: 0, scale: 0.78, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}>
      <Icon size={48} strokeWidth={1.7} />
    </motion.div>
    <div className="pace-track">
      <motion.span style={{ width: progress * 100 + '%' }} initial={reducedMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }} transition={{ duration: reducedMotion ? 0 : 0.95, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  </div>;
}

function MilestoneMeter({ progress, icon: Icon }: { progress: number; icon: typeof Flag }) {
  const reducedMotion = useReducedMotion();

  return <div className="milestone-meter" aria-hidden="true">
    <svg className="milestone-meter-ring" viewBox="0 0 144 144" fill="none" strokeWidth="8">
      <circle cx="72" cy="72" r="66" stroke="#dce8fb" />
      <motion.circle cx="72" cy="72" r="66" stroke="var(--primary)" strokeLinecap="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: progress }}
        transition={{ duration: reducedMotion ? 0 : 1, ease: [0.22, 1, 0.36, 1] }} />
    </svg>
    <div>
      <motion.span className="milestone-meter-icon"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.65, rotate: -15 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.55, delay: reducedMotion ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}>
        <Icon size={26} />
      </motion.span>
      <strong>{Math.round(progress * 100)}%</strong>
    </div>
  </div>;
}

function readAttempt(): Attempt | null {
  try {
    const draft = JSON.parse(localStorage.getItem(attemptKey) ?? 'null');
    const version = draft?.version === undefined ? 1 : draft.version;
    if (!isAssessmentVersion(version)) return null;
    const questions = questionSet(version);
    if (!draft || typeof draft.id !== 'string' || !Number.isInteger(draft.index) ||
      draft.index < 0 || draft.index >= questions.length || !Array.isArray(draft.answers) ||
      draft.answers.length !== questions.length ||
      !questions.every((question, index) => draft.answers[index] === null ||
        (Number.isInteger(draft.answers[index]) && draft.answers[index] >= 0 && draft.answers[index] < question.options.length))) return null;
    const elapsedMs = Number.isFinite(draft.elapsedMs) && draft.elapsedMs >= 0 ? draft.elapsedMs : 0;
    const backgroundStep = validAnswers(draft.answers, version) && (draft.backgroundStep === 'age' || draft.backgroundStep === 'education')
      ? draft.backgroundStep : undefined;
    const answered = draft.answers.filter((value: number | null) => value !== null).length;
    const pace = draft.earlyPace;
    const earlyPace = pace && Number.isInteger(pace.measured) && pace.measured >= 0 && pace.measured <= answered &&
      Number.isFinite(pace.totalMs) && pace.totalMs >= 0 && pace.totalMs <= elapsedMs &&
      (pace.promptStartedMs === undefined || (
        Number.isFinite(pace.promptStartedMs) && pace.promptStartedMs >= 0 && pace.promptStartedMs <= elapsedMs
      )) ? pace : undefined;
    const milestone = !backgroundStep && assessmentMilestones(questions.length).includes(draft.milestone) && draft.milestone === answered
      ? draft.milestone : undefined;
    const reflection = version === 2 && !backgroundStep && draft.reflection === answered && reflections[answered]
      ? answered : undefined;
    const background = {
      age: ageRanges.find(item => item === draft.background?.age),
      education: educationLevels.find(item => item === draft.background?.education),
    };
    return { ...draft, version, elapsedMs, earlyPace, backgroundStep, milestone, reflection, background, memorySeen: draft.memorySeen === true, openingWordSeen: draft.openingWordSeen === true };
  } catch {
    return null;
  }
}

function elapsedTime(clock: { accumulatedMs: number; startedAt: number | null }) {
  return clock.accumulatedMs + (clock.startedAt === null ? 0 : performance.now() - clock.startedAt);
}

function createAttempt(): Attempt {
  return { id: crypto.randomUUID(), version: latestAssessmentVersion, index: 0, elapsedMs: 0, earlyPace: { totalMs: 0, measured: 0 }, answers: questionSet(latestAssessmentVersion).map(() => null) };
}

function persistAttempt(attempt: Attempt): Notice | null {
  try {
    localStorage.setItem(attemptKey, JSON.stringify(attempt));
    return null;
  } catch {
    return {
      title: 'Progress couldn’t be saved',
      message: 'Browser storage is unavailable. Keep this tab open while you answer to retain your progress.',
    };
  }
}

const memoryDuration = 5;

function MemorySequence({ stimulus, heading, reveal, delayed = false }: {
  stimulus: string;
  heading: Ref<HTMLHeadingElement>;
  reveal: (value: true) => void;
  delayed?: boolean;
}) {
  const [remaining, setRemaining] = useState(memoryDuration);
  const items = stimulus.split(' · ');
  const isNumberSequence = items.every(item => /^\d+$/.test(item));

  useEffect(() => {
    if (delayed) return;
    const deadline = performance.now() + memoryDuration * 1000;
    const interval = window.setInterval(() => {
      setRemaining(Math.max(1, Math.ceil((deadline - performance.now()) / 1000)));
    }, 100);
    const timeout = window.setTimeout(() => reveal(true), memoryDuration * 1000);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [reveal, delayed]);

  return <div className="memory-question stack">
    <h1 ref={heading} tabIndex={-1}>Memorize this {isNumberSequence ? 'number' : 'word'} sequence</h1>
    {delayed && <p>You’ll recall it after the next two questions.</p>}
    <div className="memory-panel">
      <ol className="memory-sequence" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }} aria-label={isNumberSequence ? 'Number sequence' : 'Word sequence'}>
        {items.map((item, index) => <li key={index} className={isNumberSequence ? 'number-tile' : undefined}>{item}</li>)}
      </ol>
      {!delayed && <div className="memory-track" aria-hidden="true"><span style={{ animationDuration: memoryDuration + 's' }} /></div>}
    </div>
    {delayed
      ? <button autoFocus className="button primary" type="button" onClick={() => reveal(true)}>I’ve memorized it <ArrowRight size={16} /></button>
      : <p className="memory-countdown" role="timer" aria-label="Sequence countdown">Disappears in <strong>{remaining}</strong> {remaining === 1 ? 'second' : 'seconds'}</p>}
  </div>;
}

function AnswerButtons({ options, onAnswer, selected, visual = false, diagram, agreement = false }: {
  options: readonly string[]; onAnswer: (index: number) => void; selected?: number | null; visual?: boolean; diagram?: Question['diagram']; agreement?: boolean;
}) {
  return <div className={'options' + (visual ? ' visual-options' : '') + (agreement ? ' agreement-options' : '')} role="group" aria-label="Choose one answer">
    {options.map((option, index) => <button type="button" key={option}
      className={selected === index ? 'option assessment-option selected' : 'option assessment-option'}
      onClick={() => onAnswer(index)}>
      <span className="option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
      {visual && <span className="visual-answer-shape">{diagram ? <DiagramTile kind={diagram.kind} value={diagram.choices[index]} /> : <Shape name={option} size={30} />}</span>}
      <span className={visual ? 'sr-only' : undefined}>{option}</span>
      {selected === index && <span className="sr-only">Previous answer</span>}
      {!visual && <ArrowRight className="option-arrow" size={17} aria-hidden="true" />}
    </button>)}
  </div>;
}

export function Assessment() {
  const [phase, setPhase] = useState<'loading' | 'questions' | 'complete'>('loading');
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [issue, setIssue] = useState<Notice | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const draftRef = useRef<Attempt | null>(null);
  const pauseClock = useRef<(() => void) | null>(null);
  const clock = useRef({ accumulatedMs: 0, startedAt: null as number | null });
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef('');
  useEffect(() => {
    if (draftRef.current) return;
    const saved = readAttempt();
    const draft = saved ?? createAttempt();

    if (!saved) {
      let invalidDraft = false;
      try {
        const raw = localStorage.getItem(attemptKey);
        invalidDraft = raw !== null && raw !== 'null';
      } catch { /* The write below reports unavailable storage. */ }
      const saveIssue = persistAttempt(draft);
      setIssue(saveIssue ?? (invalidDraft ? {
        title: 'Saved assessment couldn’t be loaded',
        message: 'A new attempt is ready at Question 1.',
      } : null));
    }
    draftRef.current = draft;
    setAttempt(draft);
    setPhase('questions');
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
  }, [phase, attempt?.id]);
  const questions = questionSet(attempt?.version ?? latestAssessmentVersion);
  const milestones = assessmentMilestones(questions.length);
  const finalItem = questions.at(-1);
  const recallStimulus = attempt?.version === 1 && finalItem && 'stimulus' in finalItem ? finalItem.stimulus : undefined;
  const answered = attempt?.answers.filter(answer => answer !== null).length ?? 0;
  const firstMilestone = attempt?.milestone !== undefined && attempt.milestone === milestones[0];
  const fastStart = firstMilestone && attempt.earlyPace?.measured === answered &&
    attempt.earlyPace.totalMs <= answered * fastAnswerAverageMs;
  const showOpeningWord = attempt?.index === 0 && !attempt.openingWordSeen && answered === 0;
  const showDelayedMemory = Boolean(recallStimulus && attempt?.index === questions.length - 3 && !attempt.memorySeen && !attempt.backgroundStep);
  const view = [phase, attempt?.id, attempt?.index, revealed, attempt?.milestone, attempt?.reflection, attempt?.backgroundStep, showOpeningWord, showDelayedMemory].join(':');
  useEffect(() => {
    if (previousView.current !== view && phase !== 'loading') heading.current?.focus();
    previousView.current = view;
  }, [view, phase]);

  const item = attempt ? questionForAttempt(attempt) : null;
  const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const seconds = String(elapsedSeconds % 60).padStart(2, '0');

  function save(next: Attempt) {
    if (next.id === draftRef.current?.id) next = { ...next, elapsedMs: elapsedTime(clock.current) };
    if (next.earlyPace?.promptStartedMs === undefined && next.earlyPace && next.openingWordSeen &&
      next.index < milestones[0] && !next.reflection && !next.milestone && !next.backgroundStep) {
      next = { ...next, earlyPace: { ...next.earlyPace, promptStartedMs: next.elapsedMs } };
    }
    draftRef.current = next;
    setAttempt(next);
    setIssue(persistAttempt(next));
  }

  function move(index: number) {
    if (!attempt) return;
    setRevealed(false);
    save({ ...attempt, index, milestone: undefined, reflection: undefined, backgroundStep: undefined });
  }

  function finish(attempt: Attempt, answers: number[]) {
    const result: Result = { id: attempt.id, version: attempt.version, completedAt: new Date().toISOString(), answers, background: attempt.background };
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
    if (validAnswers(answers, current.version)) {
      save({ ...current, answers, milestone: undefined, reflection: undefined, backgroundStep: 'age' });
      return;
    }

    if (current.index === questions.length - 1) {
      save({ ...current, answers });
      setIssue({ title: 'Assessment incomplete', message: 'Some answers are missing. Pick up at the first unanswered question to keep your progress.', action: 'resume' });
      return;
    }

    const milestone = count > answered && milestones.includes(count) ? count : undefined;
    const reflection = current.version === 2 && count > answered && reflections[count] ? count : undefined;
    const pace = current.earlyPace;
    const earlyPace = pace?.promptStartedMs !== undefined && current.answers[current.index] === null && current.index < milestones[0]
      ? { totalMs: pace.totalMs + Math.max(0, elapsedTime(clock.current) - pace.promptStartedMs), measured: pace.measured + 1 }
      : pace;
    setRevealed(false);
    save({ ...current, answers, index: current.index + 1, earlyPace, milestone, reflection });
  }

  function answerBackground(value?: Background['age'] | Background['education']) {
    const current = draftRef.current;
    if (!current || !validAnswers(current.answers, current.version)) {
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
    {phase === 'loading' && <p role="status">Loading assessment…</p>}
    {phase === 'questions' && attempt && item && <div className="card assessment-card stack">
      <MotionSequence key={view} className="stack" items=":scope > section > *, :scope > :not(section)"
        revealOnMount={Boolean(attempt.milestone && !attempt.reflection && !showOpeningWord)}>
      {showOpeningWord ? <section className="opening-memory stack">
        <h1 ref={heading} tabIndex={-1}>Keep this word in mind</h1>
        <p>We’ll ask you to recognize it later in the assessment.</p>
        <div className="opening-memory-word">{openingWord}</div>
        <button className="button primary" onClick={() => save({ ...attempt, openingWordSeen: true })}>
          I’m ready <ArrowRight size={16} aria-hidden="true" />
        </button>
      </section> : attempt.reflection ? <section className="assessment-background stack">
        <h1 ref={heading} tabIndex={-1}>{reflections[attempt.reflection]}</h1>
        <AnswerButtons options={agreementChoices} agreement onAnswer={() => save({ ...attempt, reflection: undefined })} />
      </section> : attempt.milestone ? <section className={firstMilestone ? 'assessment-milestone pace-milestone' : 'assessment-milestone stack'}>
        {firstMilestone ? <>
          <h1 ref={heading} tabIndex={-1}>{fastStart ? 'Impressive speed! You’re off to a fast start.' : 'Your Mind Is Just Getting Warmed Up!'}</h1>
          <PaceIllustration fast={fastStart} progress={answered / questions.length} />
          <p>{fastStart
            ? 'Being able to think quickly can help you tackle everyday challenges, notice important details, and respond effectively.'
            : 'Every question brings you closer to discovering your cognitive strengths. Stay focused and trust your instincts.'}</p>
        </> : <>
          <span className="eyebrow">{answered} of {questions.length} answered</span>
          <h1 ref={heading} tabIndex={-1}>{answered >= milestones.at(-1)! ? 'You’re nearly there' : 'You’ve reached the halfway point'}</h1>
          <MilestoneMeter progress={answered / questions.length} icon={answered >= milestones.at(-1)! ? Flag : Sparkles} />
          <p>{'trait' in item
            ? 'You’ve finished the reasoning questions. The final 10 statements ask about your everyday preferences.'
            : `${questions.length - answered} questions to go. Take them at your own pace.`}</p>
        </>}
        <button className="button primary" onClick={() => save({ ...attempt, milestone: undefined })}>Continue assessment <ArrowRight size={16} /></button>
      </section> : attempt.backgroundStep ? <section className="assessment-background stack">
        <span className="eyebrow">Optional background · {attempt.backgroundStep === 'age' ? '1' : '2'} of 2</span>
        <h1 ref={heading} tabIndex={-1}>{attempt.backgroundStep === 'age' ? 'What is your age range?' : 'What is your highest level of education?'}</h1>
        <p>Your choice stays in this browser and doesn’t affect your score.</p>
        <AnswerButtons options={attempt.backgroundStep === 'age' ? ageRanges : educationLevels}
          onAnswer={index => answerBackground(attempt.backgroundStep === 'age' ? ageRanges[index] : educationLevels[index])} />
        <button className="text-link" onClick={() => answerBackground()}>Skip question <ArrowRight size={16} /></button>
      </section> : 'trait' in item ? <section className="assessment-background stack">
        <h1 ref={heading} tabIndex={-1}>{item.prompt}</h1>
        <AnswerButtons options={item.options} agreement onAnswer={answerQuestion} />
      </section> : showDelayedMemory && recallStimulus ? <MemorySequence stimulus={recallStimulus} heading={heading} delayed
          reveal={() => save({ ...attempt, memorySeen: true })} /> :
          item.stimulus && !revealed && !(attempt.index === questions.length - 1 && attempt.memorySeen)
          ? <MemorySequence stimulus={item.stimulus} heading={heading} reveal={setRevealed} /> : <>
          <h1 ref={heading} tabIndex={-1}>{item.prompt}</h1>
          <div className={item.pattern || item.visual || item.diagram ? 'visual-question' : undefined}>
            <QuestionVisual question={item} />
            <AnswerButtons options={item.options} onAnswer={answerQuestion} selected={attempt.answers[attempt.index]} visual={Boolean(item.pattern || item.diagram)} diagram={item.diagram} />
          </div>
      </>}
      </MotionSequence>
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
            {issue.action === 'exit' ? 'Keep going' : issue.action === 'restart' ? 'Cancel' : 'Dismiss'}
          </button>
          {issue.action === 'exit' && <>
            <button className="button secondary" onClick={() => setIssue({
              title: 'Start a new attempt?',
              message: 'Your current progress will be replaced. Completed results will still be available.',
              action: 'restart',
            })}>Start a new attempt</button>
            <Link href="/" className="button primary" onNavigate={() => pauseClock.current?.()}>Exit assessment</Link>
          </>}
          {issue.action === 'restart' && <button className="button primary" onClick={() => {
            setRevealed(false);
            save(createAttempt());
          }}>Start over</button>}
        </div>
      </>}
    </dialog>
    </main></div>;
}
