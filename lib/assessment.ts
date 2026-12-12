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
export const latestAssessmentVersion = 3;
export type AssessmentVersion = 1 | 2 | 3;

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
const expandedQuestions: Question[] = [
  { category: 'Logical reasoning', prompt: 'Every ceramic mug on a shelf has a handle. One item on that shelf has no handle. What must be true?', options: ['It is made of glass', 'It is not a ceramic mug', 'It is a ceramic mug', 'It is a plate'], correct: 1 },
  { category: 'Numerical reasoning', prompt: 'Four identical rolls of tape cost 28 credits. What do nine rolls cost?', options: ['54 credits', '56 credits', '63 credits', '72 credits'], correct: 2 },
  { category: 'Pattern recognition', prompt: 'One letter alternates, while the other moves through the alphabet. What comes next? AM, BN, AO, BP, …', options: ['AQ', 'AP', 'BQ', 'AR'], correct: 0 },
  { category: 'Spatial reasoning', prompt: 'You face east and turn 90° counterclockwise, then 180° clockwise. Which way are you facing?', options: ['North', 'East', 'West', 'South'], correct: 3, visual: 'compass' },
  { category: 'Verbal reasoning', prompt: 'A thermometer measures temperature. A compass indicates what?', options: ['Weight', 'Distance', 'Speed', 'Direction'], correct: 3 },
  { category: 'Logical reasoning', prompt: 'A parcel contains exactly one item: a book, a scarf, or a mug. The item is neither a book nor a mug. What is it?', options: ['A mug', 'A scarf', 'A book', 'It cannot be determined'], correct: 1 },
  { category: 'Working memory', stimulus: '4 · 7 · 2 · 9', prompt: 'Which digit came immediately before 2?', options: ['4', '2', '7', '9'], correct: 2 },
  { category: 'Numerical reasoning', prompt: 'A tank holds 60 liters when full. It is one-third full. If 15 liters are added, how many liters are in the tank?', options: ['35 liters', '30 liters', '40 liters', '45 liters'], correct: 0 },
  { category: 'Pattern recognition', prompt: 'Each symbol block is one letter longer than the previous block. Which block comes next? A, BB, AAA, BBBB, …', options: ['BBBBB', 'AAAA', 'AAAAAA', 'AAAAA'], correct: 3 },
  { category: 'Spatial reasoning', prompt: 'A vertical line acts as a mirror on a page. An arrow on the left points toward the line. Which way does its reflection on the right point?', options: ['Up', 'Right', 'Left', 'Down'], correct: 2 },
  { category: 'Verbal reasoning', prompt: 'The trail was so steep that we had to pause at each bend. Which word best describes the sentence’s main idea?', options: ['Difficulty', 'Distance', 'Weather', 'Direction'], correct: 0 },
  { category: 'Working memory', stimulus: '6 · 3 · 8 · 1 · 5', prompt: 'Which digit was second from the end?', options: ['3', '1', '5', '8'], correct: 1 },
  { category: 'Logical reasoning', prompt: 'Ava finished before Niko. Niko finished before Rui. Tali finished after Ava but before Niko. Who finished third?', options: ['Tali', 'Ava', 'Rui', 'Niko'], correct: 3 },
  { category: 'Numerical reasoning', prompt: 'You mix 2 parts concentrate with 5 parts water. How much concentrate is in 21 cups of the mixture?', options: ['6 cups', '5 cups', '7 cups', '10 cups'], correct: 0 },
  { category: 'Pattern recognition', prompt: 'The dots repeat in a three-tile cycle. Which tile comes next?',
    options: ['Dot at the top', 'Dot on the left', 'Dot at the bottom', 'Dot on the right'], correct: 2,
    diagram: { kind: 'beads', tiles: [1, 2, 3, 1], choices: [0, 3, 2, 1], labels: ['Dot at the top', 'Dot on the right', 'Dot at the bottom', 'Dot on the left'] } },
  { category: 'Spatial reasoning', prompt: 'You fold a square sheet in half along its vertical centerline. You punch one hole away from the fold. Where are the two holes after you unfold it?', options: ['One above the other', 'One on the fold and one at an edge', 'At different heights and distances from the fold', 'At the same height, equally far from the fold on opposite sides'], correct: 3 },
  { category: 'Verbal reasoning', prompt: 'Which pair has the same relationship as “seed is to plant”?', options: ['Feather is to bird', 'Nest is to bird', 'Egg is to bird', 'Wing is to bird'], correct: 2 },
  { category: 'Working memory', stimulus: '7 · 2 · 5 · 9 · 3 · 1', prompt: 'Which two digits were immediately after 5, in order?', options: ['9, 3', '3, 9', '2, 9', '3, 1'], correct: 0 },
  { category: 'Logical reasoning', prompt: 'If the workshop opens, the sign lights up. Today the sign is lit. What follows from these two facts alone?', options: ['The workshop must be open', 'The workshop must be closed', 'The sign must have turned off earlier', 'The workshop could be open or closed'], correct: 3 },
  { category: 'Numerical reasoning', prompt: 'Two printers working at the same rate print 30 pages in 5 minutes. How many pages can three of those printers print in 4 minutes?', options: ['30', '36', '40', '45'], correct: 1 },
  { category: 'Pattern recognition', prompt: 'The first letters move forward two places, and the second letters move back two. Which pair comes next? AZ, CX, EV, …', options: ['FT', 'GU', 'GT', 'HS'], correct: 2 },
  { category: 'Spatial reasoning', prompt: 'Each arrow turns the same amount in the same direction. Which arrow completes the sequence?',
    options: ['Down', 'Up', 'Right', 'Left'], correct: 2,
    diagram: { kind: 'arrow', tiles: [2, 3, 0], choices: [2, 0, 1, 3], labels: ['Up', 'Right', 'Down', 'Left'] } },
  { category: 'Verbal reasoning', prompt: 'Every draft was either revised or discarded. Which sentence means the same thing?', options: ['Every draft was revised', 'Some drafts were neither revised nor discarded', 'No draft was left both unrevised and undiscarded', 'Exactly one draft was discarded'], correct: 2 },
  { category: 'Working memory', stimulus: '2 · 8 · 4 · 7 · 1 · 6 · 3', prompt: 'Which list contains the same first three digits in reverse order?', options: ['8, 4, 2', '4, 8, 2', '7, 4, 8', '2, 4, 8'], correct: 1 },
  { category: 'Logical reasoning', prompt: 'Three files are sorted so that D comes before E and F comes before E. Which statement must be true?', options: ['D is first', 'F is first', 'E is second', 'E is last'], correct: 3 },
  { category: 'Numerical reasoning', prompt: 'A price of 80 credits rises by 25%, then the new price falls by 20%. What is the final price?', options: ['80 credits', '76 credits', '84 credits', '100 credits'], correct: 0 },
  { category: 'Pattern recognition', prompt: 'Two numerical rules alternate: multiply by 2, then subtract 1. What comes next? 3, 6, 5, 10, 9, …', options: ['14', '16', '17', '18'], correct: 3 },
  { category: 'Spatial reasoning', prompt: 'You paint all six faces of a cube, then cut it into a 3 × 3 × 3 grid of smaller cubes. How many small cubes have paint on exactly two faces?', options: ['6', '8', '12', '18'], correct: 2 },
  { category: 'Verbal reasoning', prompt: 'Which word describes a statement that can reasonably be understood in more than one way?', options: ['Ambiguous', 'Detailed', 'Explicit', 'Consistent'], correct: 0 },
  { category: 'Working memory', prompt: 'Which word did you see before the first question?', options: ['Window', 'Meadow', 'Compass', openingWord], correct: 3 },
];

const personalityTraits = {
  openness: { label: 'Openness', lower: 'Prefers familiar approaches', higher: 'Enjoys trying new approaches' },
  conscientiousness: { label: 'Conscientiousness', lower: 'Prefers flexibility over detailed plans', higher: 'Likes planning and keeping track of details' },
  extraversion: { label: 'Extraversion', lower: 'Often prefers quiet or time alone', higher: 'Often feels energized by social interaction' },
  agreeableness: { label: 'Agreeableness', lower: 'Often prioritizes a direct point of view', higher: 'Often looks for common ground' },
  emotionalStability: { label: 'Emotional stability', lower: 'Often takes longer to settle after stress', higher: 'Often stays calm or settles quickly after stress' },
} as const;

type Trait = keyof typeof personalityTraits;
type PersonalityItem = { trait: Trait; prompt: string; reversed?: true; options: typeof agreementChoices };

const personalityStatements: Omit<PersonalityItem, 'options'>[] = [
  { trait: 'openness', prompt: 'I enjoy trying a new way of doing something, even when my usual method works.' },
  { trait: 'conscientiousness', prompt: 'When a task has several parts, I make a plan before I start.' },
  { trait: 'extraversion', prompt: 'Spending time with a group usually gives me energy.' },
  { trait: 'agreeableness', prompt: 'When people disagree, I look for a solution everyone can live with.' },
  { trait: 'emotionalStability', prompt: 'I usually settle down quickly after a stressful interruption.' },
  { trait: 'openness', prompt: 'When I can choose, I stick to activities I already know well.', reversed: true },
  { trait: 'conscientiousness', prompt: 'I prefer to work things out as I go, even when a task has several deadlines.', reversed: true },
  { trait: 'extraversion', prompt: 'After a busy day, I usually recharge by spending time alone.', reversed: true },
  { trait: 'agreeableness', prompt: 'In a disagreement, I would rather state my position plainly than look for a compromise.', reversed: true },
  { trait: 'emotionalStability', prompt: 'When a small setback upsets me, it tends to stay on my mind.', reversed: true },
];

type AssessmentItem = Question | PersonalityItem;

const expandedAssessment: AssessmentItem[] = [
  ...expandedQuestions,
  ...personalityStatements.map(item => ({ ...item, options: agreementChoices })),
];

export const reflections: Readonly<Record<number, string | undefined>> = {
  3: 'When I’m learning a new skill, I like to try a small example first.',
  8: 'I find it easy to imagine how an object looks when I turn it around.',
};

export function isAssessmentVersion(version: unknown): version is AssessmentVersion {
  return version === 1 || version === 2 || version === 3;
}

export function questionSet(version: AssessmentVersion): readonly AssessmentItem[] {
  if (version === 3) return expandedAssessment;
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

export function questionForAttempt(attempt: Pick<Attempt, 'index' | 'openingWordSeen'> & { version?: AssessmentVersion }): AssessmentItem {
  const question = questionSet(attempt.version ?? 1)[attempt.index];
  if (!('correct' in question) || attempt.version === 2 || attempt.version === 3 || attempt.index !== 5 || !attempt.openingWordSeen) return question;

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
    let total = 0;
    let correct = 0;
    questionSet(result.version ?? 1).forEach((question, index) => {
      if ('category' in question && question.category === category) {
        total++;
        if (question.correct === result.answers[index]) correct++;
      }
    });
    return { category, total, correct };
  });
}

export function personalityProfile(result: Pick<Result, 'version' | 'answers'>) {
  const traits = new Map<Trait, { sum: number; count: number }>();
  questionSet(result.version).forEach((item, index) => {
    if (!('trait' in item)) return;
    const answer = result.answers[index];
    if (!Number.isInteger(answer) || answer < 0 || answer >= item.options.length) return;
    const entry = traits.get(item.trait) ?? { sum: 0, count: 0 };
    entry.sum += item.reversed ? answer + 1 : item.options.length - answer;
    entry.count++;
    traits.set(item.trait, entry);
  });

  return [...traits].filter(([, { count }]) => count === 2).map(([trait, { sum, count }]) => {
    const { label, lower, higher } = personalityTraits[trait];
    const average = sum / count;
    return { trait, label, description: average <= 2.5 ? lower : average >= 3.5 ? higher : 'Mixed or neutral responses' };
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
