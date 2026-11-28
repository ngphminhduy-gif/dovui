import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPresentationState,
  nextPresentationStep,
  reorderArray,
  revealAllRound2Answers,
  sortRound2Items,
  toggleRound2AnswerIndex,
  upsertRound2Number,
  validateAndNormalizeBackup,
} from './quizLogic';
import {
  DEFAULT_PRESENTATION_STATE,
  DEFAULT_ROUND2_ITEMS,
  DEFAULT_ROUND3_QUESTIONS,
} from '../data/defaultQuizData';
import { PresentationState } from '../types/quiz';

test('sortRound2Items sorts items numerically ascending', () => {
  const shuffled = [
    { id: 'a', number: 99, answers: ['x'] },
    { id: 'b', number: 3, answers: ['y'] },
    { id: 'c', number: 12, answers: ['z'] },
  ];
  const sorted = sortRound2Items(shuffled);
  assert.deepEqual(
    sorted.map((i) => i.number),
    [3, 12, 99]
  );
});

test('upsertRound2Number rejects duplicate numbers and negative numbers', () => {
  const dupResult = upsertRound2Number(DEFAULT_ROUND2_ITEMS, null, 7);
  assert.ok(dupResult.error);
  assert.equal(dupResult.items.length, DEFAULT_ROUND2_ITEMS.length);

  const negResult = upsertRound2Number(DEFAULT_ROUND2_ITEMS, null, -5);
  assert.ok(negResult.error);

  const validResult = upsertRound2Number(DEFAULT_ROUND2_ITEMS, null, 24);
  assert.equal(validResult.error, undefined);
  assert.equal(validResult.items.length, DEFAULT_ROUND2_ITEMS.length + 1);
  assert.equal(validResult.items[7].number, 24);
});

test('reorderArray moves elements safely and ignores out-of-bounds indices', () => {
  assert.deepEqual(reorderArray(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(reorderArray(['a', 'b', 'c'], -1, 1), ['a', 'b', 'c']);
  assert.deepEqual(reorderArray(['a', 'b', 'c'], 1, 5), ['a', 'b', 'c']);
});

test('toggleRound2AnswerIndex toggles individual indices in sorted order', () => {
  let revealed = toggleRound2AnswerIndex([], 2);
  assert.deepEqual(revealed, [2]);
  revealed = toggleRound2AnswerIndex(revealed, 0);
  assert.deepEqual(revealed, [0, 2]);
  revealed = toggleRound2AnswerIndex(revealed, 2);
  assert.deepEqual(revealed, [0]);
  assert.deepEqual(revealAllRound2Answers(4), [0, 1, 2, 3]);
});

test('nextPresentationStep advances Round 2 answers and Round 3 2-step reveal', () => {
  // Round 2: reveals next unrevealed answer index
  let r2State: PresentationState = {
    ...DEFAULT_PRESENTATION_STATE,
    activeRound: 'round2',
    round2RevealedIndices: [1],
  };
  r2State = nextPresentationStep(r2State, 3);
  assert.deepEqual(r2State.round2RevealedIndices, [0, 1]);
  r2State = nextPresentationStep(r2State, 3);
  assert.deepEqual(r2State.round2RevealedIndices, [0, 1, 2]);
  // No-op when all revealed
  r2State = nextPresentationStep(r2State, 3);
  assert.deepEqual(r2State.round2RevealedIndices, [0, 1, 2]);

  // Round 3: 0 -> 1 -> 2 -> 2
  let r3State: PresentationState = {
    ...DEFAULT_PRESENTATION_STATE,
    activeRound: 'round3',
    round3RevealStep: 0,
  };
  r3State = nextPresentationStep(r3State, 0);
  assert.equal(r3State.round3RevealStep, 1);
  r3State = nextPresentationStep(r3State, 0);
  assert.equal(r3State.round3RevealStep, 2);
  r3State = nextPresentationStep(r3State, 0);
  assert.equal(r3State.round3RevealStep, 2);
});

test('clampPresentationState bounds indices cleanly', () => {
  const clamped = clampPresentationState(
    {
      ...DEFAULT_PRESENTATION_STATE,
      round2Index: 99,
      round3Index: -2,
    },
    10,
    8
  );
  assert.equal(clamped.round2Index, 9);
  assert.equal(clamped.round3Index, 0);
});

test('validateAndNormalizeBackup accepts valid backup and rejects malformed input', () => {
  const valid = validateAndNormalizeBackup({
    version: 1,
    round2: DEFAULT_ROUND2_ITEMS,
    round3: DEFAULT_ROUND3_QUESTIONS,
  });
  assert.equal(valid.error, undefined);
  assert.equal(valid.data?.round2.length, 10);
  assert.equal(valid.data?.round3.length, 8);

  const invalid = validateAndNormalizeBackup({ hello: 'world' });
  assert.ok(invalid.error);
});
