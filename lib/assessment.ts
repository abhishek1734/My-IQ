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
};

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

export const attemptKey = 'cogniva-attempt-v1';
export const historyKey = 'cogniva-results-v1';
export const ageRanges = ['Under 18', '18–24', '25–34', '35–44', '45–54', '55–64', '65 or older'] as const;
export const educationLevels = ['Some secondary school', 'Secondary school diploma', 'College or vocational training', 'Bachelor’s degree', 'Graduate degree', 'Other'] as const;

export type Background = { age?: typeof ageRanges[number]; education?: typeof educationLevels[number] };
export type Attempt = {
  id: string; index: number; elapsedMs: number; answers: Array<number | null>;
  milestone?: number; memorySeen?: boolean; openingWordSeen?: boolean; backgroundStep?: 'age' | 'education'; background?: Background;
};
export type Result = { id: string; version: 1; completedAt: string; answers: number[]; background?: Background };

export const openingWord = 'Lantern';

export function questionForAttempt(attempt: Pick<Attempt, 'index' | 'openingWordSeen'>): Question {
  const question = questions[attempt.index];
  if (attempt.index !== 5 || !attempt.openingWordSeen) return question;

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
    const items = questions.map((question, index) => ({ question, index })).filter(item => item.question.category === category);
    return { category, total: items.length, correct: items.filter(({ question, index }) => question.correct === result.answers[index]).length };
  });
}

export function validAnswers(answers: unknown): answers is number[] {
  return Array.isArray(answers) && answers.length === questions.length &&
    questions.every((question, index) => Number.isInteger(answers[index]) && answers[index] >= 0 && answers[index] < question.options.length);
}

export function readResults(): Result[] {
  try {
    const results: unknown = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    if (!Array.isArray(results)) return [];
    return results.filter(item => item?.version === 1 && typeof item.id === 'string' &&
      typeof item.completedAt === 'string' && Number.isFinite(Date.parse(item.completedAt)) && validAnswers(item.answers));
  } catch {
    return [];
  }
}
