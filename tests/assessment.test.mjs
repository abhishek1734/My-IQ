import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessmentMilestones, latestAssessmentVersion, openingWord, personalityProfile, questionForAttempt, questionSet, questions, score, validAnswers } from '../lib/assessment.ts';

test('a complete attempt reports two answers for each of the six abilities', () => {
  const answers = questions.map(question => question.correct);
  assert.equal(validAnswers(answers), true);
  assert.deepEqual(score({ answers }).map(({ correct, total }) => [correct, total]), Array(6).fill([2, 2]));
});

test('a single incorrect answer changes only its category result', () => {
  const answers = questions.map(question => question.correct);
  answers[0] = (answers[0] + 1) % questions[0].options.length;
  const results = score({ answers });
  assert.equal(results.find(item => item.category === questions[0].category).correct, 1);
  assert.equal(results.reduce((count, item) => count + item.correct, 0), 11);
});

test('submission validation rejects sparse, incomplete, and out-of-range answers', () => {
  const answers = questions.map(question => question.correct);
  assert.equal(validAnswers(Array(questions.length)), false);
  assert.equal(validAnswers(answers.slice(1)), false);
  assert.equal(validAnswers([null, ...answers.slice(1)]), false);
  assert.equal(validAnswers([-1, ...answers.slice(1)]), false);
  assert.equal(validAnswers([questions[0].options.length, ...answers.slice(1)]), false);
});

test('assessment encouragement scales by length and excludes completion', () => {
  assert.deepEqual(assessmentMilestones(12), [3, 6, 9]);
  assert.deepEqual(assessmentMilestones(40), [10, 20, 30]);
  assert.deepEqual(assessmentMilestones(2), [1]);
  assert.deepEqual(assessmentMilestones(1), []);
});

test('opening-word recall preserves the scoring index and supports earlier drafts', () => {
  const original = questionForAttempt({ index: 5 });
  const recall = questionForAttempt({ index: 5, openingWordSeen: true });
  assert.equal(original, questions[5]);
  assert.equal(recall.category, original.category);
  assert.equal(recall.correct, original.correct);
  assert.equal(recall.options[recall.correct], openingWord);
  assert.equal(recall.stimulus, undefined);
});

test('new results score against their own bank and cannot reuse legacy answer lengths', () => {
  const bank = questionSet(2);
  const answers = bank.map(question => question.correct);
  assert.equal(answers.length, 16);
  assert.equal(validAnswers(answers, 2), true);
  assert.equal(validAnswers(answers, 1), false);
  assert.equal(validAnswers(questions.map(question => question.correct), 2), false);
  const profile = score({ version: 2, answers });
  assert.equal(profile.length, 6);
  assert.equal(profile.reduce((sum, item) => sum + item.correct, 0), 16);
  assert(profile.every(item => item.total > 0 && item.correct === item.total));
});

test('visual options and their accessible labels describe the same tiles', () => {
  for (const question of [...questionSet(2), ...questionSet(3)].filter(question => question.diagram)) {
    const { options, diagram } = question;
    assert.equal(options.length, new Set(diagram.choices).size);
    assert.deepEqual(options, diagram.choices.map(choice => diagram.labels[choice]));
  }
});

test('the current version has 40 distinct items with five scored questions in each ability', () => {
  const version = latestAssessmentVersion;
  const bank = questionSet(version);
  const answers = bank.map(item => 'correct' in item ? item.correct : 2);
  assert.equal(bank.length, 40);
  assert.equal(new Set(bank.map(item => item.prompt)).size, 40);
  assert.equal(validAnswers(answers, version), true);
  assert.equal(validAnswers(answers.slice(0, 30), version), false);
  assert.equal(validAnswers([...answers.slice(0, 39), 5], version), false);
  assert.equal(validAnswers(answers, 2), false);
  assert.deepEqual(score({ version, answers }).map(({ correct, total }) => [correct, total]), Array(6).fill([5, 5]));
});

test('opposite-keyed personality responses change the snapshot independently of cognitive accuracy', () => {
  const version = latestAssessmentVersion;
  const bank = questionSet(version);
  const profiles = [false, true].map(higher => ({
    version,
    answers: bank.map(item => 'correct' in item ? item.correct : higher === !item.reversed ? 0 : 4),
  }));
  assert.deepEqual(score(profiles[0]), score(profiles[1]));
  const [lower, higher] = profiles.map(personalityProfile);
  assert.equal(lower.length, 5);
  assert.equal(higher.length, 5);
  assert(lower.every((item, index) => item.trait === higher[index].trait && item.description !== higher[index].description));
  const neutral = personalityProfile({
    version,
    answers: bank.map(item => 'correct' in item ? item.correct : 2),
  });
  assert(neutral.every(item => item.description === 'Mixed or neutral responses'));
  assert.deepEqual(personalityProfile({ version: 2, answers: questionSet(2).map(item => item.correct) }), []);
});
