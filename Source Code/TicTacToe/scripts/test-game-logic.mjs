/**
 * Regression suite for the pure game logic. Zero dependencies: Node >= 22.6
 * strips TypeScript types natively, so the .ts module can be imported directly.
 * Run with `npm run test:logic`.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBoard,
  findDifficulty,
  findWinningLine,
  DIFFICULTIES
} from '../src/app/game/game-logic.ts';

/** Build a board with `mark` placed at each of the supplied indices. */
function place(size, indices, mark = 'X') {
  const squares = createBoard(size);
  for (const index of indices) squares[index] = mark;
  return squares;
}

test('difficulty presets are 3x3/3, 5x5/4 and 8x8/6', () => {
  assert.deepEqual(
    DIFFICULTIES.map(d => [d.key, d.size, d.winLength]),
    [['easy', 3, 3], ['medium', 5, 4], ['hard', 8, 6]]
  );
  assert.equal(findDifficulty('hard').winLength, 6);
  assert.equal(findDifficulty('unknown'), DIFFICULTIES[0]);
});

test('createBoard builds empty square boards', () => {
  for (const size of [3, 5, 8]) {
    const squares = createBoard(size);
    assert.equal(squares.length, size * size);
    assert.ok(squares.every(cell => cell === undefined));
  }
});

test('3x3: horizontal, vertical and both diagonals win', () => {
  assert.deepEqual(findWinningLine(place(3, [0, 1, 2]), 3, 3), [0, 1, 2]);
  assert.deepEqual(findWinningLine(place(3, [1, 4, 7]), 3, 3), [1, 4, 7]);
  assert.deepEqual(findWinningLine(place(3, [0, 4, 8]), 3, 3), [0, 4, 8]);
  assert.deepEqual(findWinningLine(place(3, [2, 4, 6]), 3, 3), [2, 4, 6]);
});

test('3x3: two in a row and a full board without a line are not wins', () => {
  assert.equal(findWinningLine(place(3, [0, 1]), 3, 3), null);
  // X O X / X O O / O X X — no winning line, so the game is a draw.
  const draw = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
  assert.equal(findWinningLine(draw, 3, 3), null);
});

test('5x5: four in a row wins in every direction', () => {
  assert.deepEqual(findWinningLine(place(5, [0, 1, 2, 3]), 5, 4), [0, 1, 2, 3]);
  assert.deepEqual(findWinningLine(place(5, [2, 7, 12, 17]), 5, 4), [2, 7, 12, 17]);
  assert.deepEqual(findWinningLine(place(5, [0, 6, 12, 18]), 5, 4), [0, 6, 12, 18]);
  assert.deepEqual(findWinningLine(place(5, [3, 7, 11, 15]), 5, 4), [3, 7, 11, 15]);
});

test('5x5: three in a row, mixed marks and row wrapping do not win', () => {
  assert.equal(findWinningLine(place(5, [0, 1, 2]), 5, 4), null);
  assert.equal(
    findWinningLine(['X', 'O', 'X', 'X', undefined, ...createBoard(20)], 5, 4),
    null
  );
  // 3,4 end row 0; 5,6 start row 1 — must not be treated as one horizontal run.
  assert.equal(findWinningLine(place(5, [3, 4, 5, 6]), 5, 4), null);
});

test('8x8: six in a row wins in every direction', () => {
  assert.deepEqual(findWinningLine(place(8, [0, 1, 2, 3, 4, 5]), 8, 6), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(findWinningLine(place(8, [0, 8, 16, 24, 32, 40]), 8, 6), [0, 8, 16, 24, 32, 40]);
  assert.deepEqual(findWinningLine(place(8, [0, 9, 18, 27, 36, 45]), 8, 6), [0, 9, 18, 27, 36, 45]);
  assert.deepEqual(findWinningLine(place(8, [5, 12, 19, 26, 33, 40]), 8, 6), [5, 12, 19, 26, 33, 40]);
});

test('8x8: five in a row and row wrapping do not win', () => {
  assert.equal(findWinningLine(place(8, [0, 1, 2, 3, 4]), 8, 6), null);
  // 6,7 end row 0; 8..11 start row 1 — six marks, but not one contiguous line.
  assert.equal(findWinningLine(place(8, [6, 7, 8, 9, 10, 11]), 8, 6), null);
});

test('winning indices always contain exactly winLength identical marks', () => {
  for (const { size, winLength } of DIFFICULTIES) {
    const line = findWinningLine(place(size, Array.from({ length: winLength }, (_, i) => i)), size, winLength);
    assert.ok(line);
    assert.equal(line.length, winLength);
    assert.ok(line.every(index => index >= 0 && index < size * size));
  }
});

test('a non-positive win length never wins', () => {
  assert.equal(findWinningLine(place(3, [0, 1, 2]), 3, 0), null);
});
