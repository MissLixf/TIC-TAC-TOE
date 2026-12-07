/**
 * Project Title: Tic-Tac-Toe
 * File: game-logic.ts
 * Description: Pure helpers for board geometry, difficulty presets and victory
 *              detection. Kept free of Angular primitives so the rules can be
 *              reasoned about (and tested) independently of the component.
 *
 * License:
 *   MIT License
 *
 * Copyright (c) 2022 Amey Thakur & Mega Satish
 */

export type Mark = 'X' | 'O';
export type Cell = Mark | undefined;
export type DifficultyKey = 'easy' | 'medium' | 'hard';

/**
 * @interface DifficultyConfig
 * @description Board geometry and victory threshold for one difficulty tier.
 */
export interface DifficultyConfig {
  readonly key: DifficultyKey;
  readonly label: string;
  /** Number of cells per row/column. */
  readonly size: number;
  /** Consecutive marks required to win. */
  readonly winLength: number;
}

/** Easy 3x3/3-in-a-row, Medium 5x5/4-in-a-row, Hard 8x8/6-in-a-row. */
export const DIFFICULTIES: readonly DifficultyConfig[] = [
  { key: 'easy', label: 'Easy', size: 3, winLength: 3 },
  { key: 'medium', label: 'Medium', size: 5, winLength: 4 },
  { key: 'hard', label: 'Hard', size: 8, winLength: 6 }
];

/** @description Resolves a difficulty key, falling back to Easy for unknown keys. */
export function findDifficulty(key: DifficultyKey): DifficultyConfig {
  return DIFFICULTIES.find(level => level.key === key) ?? DIFFICULTIES[0];
}

/** @description Builds an empty square board for the given edge size. */
export function createBoard(size: number): Cell[] {
  return Array<Cell>(size * size).fill(undefined);
}

/**
 * @function findWinningLine
 * @description Scans every cell along four axes (horizontal, vertical, both
 * diagonals) and returns the indices of the first run of `winLength` identical
 * marks. Row/column bounds are checked at every step, so a run never wraps
 * from the end of one row into the start of the next.
 * @param squares - Flattened row-major board.
 * @param size - Number of cells per row/column.
 * @param winLength - Consecutive marks required to win.
 * @returns The winning indices, or null when no line has been completed.
 */
export function findWinningLine(
  squares: readonly Cell[],
  size: number,
  winLength: number
): number[] | null {
  if (winLength < 1) return null;

  const directions: ReadonlyArray<readonly [number, number]> = [
    [0, 1],  // horizontal
    [1, 0],  // vertical
    [1, 1],  // diagonal down-right
    [1, -1]  // diagonal down-left
  ];

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      const mark = squares[row * size + col];
      if (!mark) continue;

      for (const [rowStep, colStep] of directions) {
        const line: number[] = [];
        let r = row;
        let c = col;

        while (
          line.length < winLength &&
          r >= 0 && r < size && c >= 0 && c < size &&
          squares[r * size + c] === mark
        ) {
          line.push(r * size + c);
          r += rowStep;
          c += colStep;
        }

        if (line.length === winLength) {
          return line;
        }
      }
    }
  }

  return null;
}
