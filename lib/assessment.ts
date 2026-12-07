export const categories = ['Logical reasoning', 'Pattern recognition', 'Spatial reasoning', 'Working memory', 'Verbal reasoning', 'Numerical reasoning'] as const;
type Category = typeof categories[number];

export type Question = {
  category: Category;
  prompt: string;
  options: string[];
  correct: number;
  stimulus?: string;
  pattern?: string[];
  visual?: 'clock' | 'compass';
  diagram?: Diagram;
};

type DiagramKind = 'frame' | 'arrow' | 'beads' | 'bars' | 'rays' | 'wave';
export type Diagram = { kind: DiagramKind; tiles: number[]; choices: number[]; labels: string[] };

export const questions: Question[] = [
  { category: 'Numerical reasoning', prompt: 'Which number comes next? 4, 7, 13, 22, 34, …', options: ['43', '46', '49', '51'], correct: 2 },
  { category: 'Pattern recognition', prompt: 'Which shape completes the second row?', pattern: ['Circle', 'Square', 'Triangle', 'Square', 'Circle', 'Square', 'Triangle'], options: ['Circle', 'Square', 'Triangle', 'Diamond'], correct: 1 },
  { category: 'Logical reasoning', prompt: 'Every sealed parcel has a label. This parcel has no label. What must be true?', options: ['It was delivered', 'It has a blank label', 'It is sealed', 'It is unsealed'], correct: 3 },
  { category: 'Spatial reasoning', prompt: 'A clock hand points to 9. It rotates 90 degrees clockwise. Where does it point?', options: ['12', '3', '6', '8'], correct: 0, visual: 'clock' },
  { category: 'Verbal reasoning', prompt: 'A key opens a lock. What does a password open in the same sense?', options: ['A keyboard', 'A document title', 'A protected account', 'A window frame'], correct: 2 },
  { category: 'Working memory', stimulus: 'Fern · Copper · Pond · Kite', prompt: 'Which item appeared immediately after Copper?', options: ['Fern', 'Kite', 'Pond', 'Copper'], correct: 2 },
  { category: 'Numerical reasoning', prompt: 'Three identical notebooks cost 18 credits. What do five notebooks cost?', options: ['21 credits', '24 credits', '27 credits', '30 credits'], correct: 3 },
  { category: 'Pattern recognition', prompt: 'Which pair comes next? AB, BC, CD, DE, …', options: ['EF', 'DF', 'ED', 'FG'], correct: 0 },
  { category: 'Logical reasoning', prompt: 'Mira arrived before Jin. Jin arrived before Sol. Who arrived last?', options: ['Mira', 'Jin', 'Sol', 'There is not enough information'], correct: 2 },
  { category: 'Spatial reasoning', prompt: 'You face north, turn right, make a half turn, then turn left. Which direction are you facing?', options: ['West', 'South', 'East', 'North'], correct: 1, visual: 'compass' },
  { category: 'Verbal reasoning', prompt: 'Which word is closest in meaning to “concise”?', options: ['Brief', 'Detailed', 'Ambiguous', 'Repetitive'], correct: 0 },
  { category: 'Working memory', stimulus: '6 · 2 · 9 · 4', prompt: 'What was the second number from the end?', options: ['6', '2', '9', '4'], correct: 2 },
];

export const openingWord = 'Lantern';
export const latestAssessmentVersion = 2;
export type AssessmentVersion = 1 | 2;

const currentQuestions: Question[] = [
  { category: 'Logical reasoning', prompt: 'A library has 18 study rooms. The booking board shows that only 6 are available. How many are booked?', options: ['6', '10', '12', '14', '18'], correct: 2 },
  { category: 'Logical reasoning', prompt: 'Mina is fifth in line. She swaps places with the person two spots ahead of her. Where is Mina now?', options: ['Second', 'Third', 'Fourth', 'Fifth', 'Seventh'], correct: 1 },
  { category: 'Spatial reasoning', prompt: 'A solid has two triangular ends connected by three rectangular faces. How many vertices does it have?', options: ['4', '5', '6', '8', '9'], correct: 2 },
  { category: 'Numerical reasoning', prompt: 'Which number follows the same rule? 3, 9, 27, 81, …', options: ['108', '162', '216', '243', '324'], correct: 3 },
  { category: 'Numerical reasoning', prompt: 'The values increase by the same amount each time. What fills the gap? 7, 12, 17, …, 27', options: ['19', '20', '21', '22', '23'], correct: 3 },
  { category: 'Working memory', stimulus: '8 · 1 · 6 · 2', prompt: 'Which digit was immediately before 6?', options: ['8', '2', '1', '6'], correct: 2 },
  { category: 'Working memory', stimulus: '5 · 2 · 7 · 3 · 8', prompt: 'What was the middle digit?', options: ['5', '2', '3', '7', '8'], correct: 3 },
  { category: 'Working memory', stimulus: '9 · 4 · 1 · 6 · 2 · 8', prompt: 'Which pair appeared at the end, in that order?', options: ['6, 2', '2, 8', '8, 2', '1, 6', '9, 4'], correct: 1 },
  { category: 'Pattern recognition', prompt: 'Each row repeats the same three frames. Which frame completes the second row?', options: ['One square', 'Two nested squares', 'Three nested squares', 'Two nested circles'], correct: 2,
    diagram: { kind: 'frame', tiles: [0, 1, 2, 0, 1], choices: [0, 1, 2, 3], labels: ['One square', 'Two nested squares', 'Three nested squares', 'Two nested circles'] } },
  { category: 'Spatial reasoning', prompt: 'The arrow turns a quarter turn clockwise at each step. Which direction comes next?', options: ['Up', 'Right', 'Left', 'Down'], correct: 2,
    diagram: { kind: 'arrow', tiles: [0, 1, 2], choices: [0, 1, 3, 2], labels: ['Up', 'Right', 'Down', 'Left'] } },
  { category: 'Pattern recognition', prompt: 'Follow the repeating order of the dotted diamonds. Which one belongs in the empty space?', options: ['Dot on the right', 'Dot at the bottom', 'Dot on the left', 'Dot at the top'], correct: 0,
    diagram: { kind: 'beads', tiles: [3, 1, 0, 3], choices: [1, 2, 3, 0], labels: ['Dot at the top', 'Dot on the right', 'Dot at the bottom', 'Dot on the left'] } },
  { category: 'Pattern recognition', prompt: 'One stripe is added to each tile. Which tile comes next?', options: ['Two stripes', 'Three stripes', 'Four stripes', 'Five stripes'], correct: 3,
    diagram: { kind: 'bars', tiles: [0, 1, 2], choices: [0, 1, 2, 3], labels: ['Two stripes', 'Three stripes', 'Four stripes', 'Five stripes'] } },
  { category: 'Spatial reasoning', prompt: 'The beams spread a little more at each step. Which fan continues the sequence?', options: ['Narrowest spread', 'Second-narrowest spread', 'Third-narrowest spread', 'Widest spread'], correct: 3,
    diagram: { kind: 'rays', tiles: [0, 1, 2], choices: [0, 1, 2, 3], labels: ['Narrowest spread', 'Second-narrowest spread', 'Third-narrowest spread', 'Widest spread'] } },
  { category: 'Pattern recognition', prompt: 'The wave alternates between a crest and a trough. What belongs in the missing tile?', options: ['A trough', 'A crest', 'A rising curve', 'A flat line'], correct: 0,
    diagram: { kind: 'wave', tiles: [0, 1, 0], choices: [1, 0, 2, 3], labels: ['A crest', 'A trough', 'A rising curve', 'A flat line'] } },
  { category: 'Working memory', prompt: 'Which word did you see before the first question?', options: ['Meadow', 'Harbor', openingWord, 'Compass'], correct: 2 },
  { category: 'Verbal reasoning', prompt: 'A glossary helps a reader find meanings. What helps a reader find the pages where a topic appears?', options: ['Preface', 'Index', 'Caption', 'Bibliography'], correct: 1 },
];

export const agreementChoices = ['Strongly agree', 'Agree', 'Neither agree nor disagree', 'Disagree', 'Strongly disagree'] as const;
export const reflections: Readonly<Record<number, string | undefined>> = {
  3: 'When I’m learning a new skill, I like to try a small example first.',
  8: 'I find it easy to imagine how an object looks when I turn it around.',
};

export function isAssessmentVersion(version: unknown): version is AssessmentVersion {
  return version === 1 || version === 2;
}

export function questionSet(version: AssessmentVersion) {
  return version === 2 ? currentQuestions : questions;
}

export const attemptKey = 'cogniva-attempt-v1';
export const historyKey = 'cogniva-results-v1';
export const ageRanges = ['Under 18', '18–24', '25–34', '35–44', '45–54', '55–64', '65 or older'] as const;
export const educationLevels = ['Some secondary school', 'Secondary school diploma', 'College or vocational training', 'Bachelor’s degree', 'Graduate degree', 'Other'] as const;

export type Background = { age?: typeof ageRanges[number]; education?: typeof educationLevels[number] };
export type EarlyAnswerPace = { totalMs: number; measured: number; promptStartedMs?: number };
export type Attempt = {
  id: string; version: AssessmentVersion; index: number; elapsedMs: number; answers: Array<number | null>;
  earlyPace?: EarlyAnswerPace;
  milestone?: number; reflection?: number; memorySeen?: boolean; openingWordSeen?: boolean; backgroundStep?: 'age' | 'education'; background?: Background;
};
export type Result = { id: string; version: AssessmentVersion; completedAt: string; answers: number[]; background?: Background };

export function questionForAttempt(attempt: Pick<Attempt, 'index' | 'openingWordSeen'> & { version?: AssessmentVersion }): Question {
  const question = questionSet(attempt.version ?? 1)[attempt.index];
  if (attempt.version === 2 || attempt.index !== 5 || !attempt.openingWordSeen) return question;

  const options = ['Compass', 'Harbor', 'Meadow'];
  // Reuse the existing correct-answer index so saved scores and reports remain compatible.
  options.splice(question.correct, 0, openingWord);
  return { ...question, stimulus: undefined, prompt: 'Which word did you see at the start of the test?', options };
}

export function assessmentMilestones(total: number) {
  return [...new Set([0.25, 0.5, 0.75].map(fraction => Math.ceil(total * fraction)))].filter(point => point < total);
}

export function score(result: Result) {
  return categories.map(category => {
    const items = questionSet(result.version).map((question, index) => ({ question, index })).filter(item => item.question.category === category);
    return { category, total: items.length, correct: items.filter(({ question, index }) => question.correct === result.answers[index]).length };
  });
}

export function validAnswers(answers: unknown, version: AssessmentVersion = 1): answers is number[] {
  const questions = questionSet(version);
  return Array.isArray(answers) && answers.length === questions.length &&
    questions.every((question, index) => Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] < question.options.length);
}

export function readResults(): Result[] {
  try {
    const results: unknown = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    if (!Array.isArray(results)) return [];
    return results.filter(item => isAssessmentVersion(item?.version) && typeof item.id === 'string' &&
      typeof item.completedAt === 'string' && Number.isFinite(Date.parse(item.completedAt)) && validAnswers(item.answers, item.version));
  } catch {
    return [];
  }
}
