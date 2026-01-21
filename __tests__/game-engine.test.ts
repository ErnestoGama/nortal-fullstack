import { computeNextState, boardsEqual, findFinalState } from '@/lib/game-engine';
import { Board } from '@/lib/types';

describe('Game of Life Engine', () => {
  describe('computeNextState', () => {
    test('block stable pattern - should not change', () => {
      // Block: 2x2 square of live cells (stable pattern)
      const block: Board = [
        [1, 1],
        [1, 1],
      ];

      const next = computeNextState(block);
      expect(boardsEqual(block, next)).toBe(true);
    });

    test('blinker oscillator - should alternate', () => {
      // Blinker: horizontal line of 3 cells (period-2 oscillator)
      const blinker1: Board = [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ];

      const blinker2: Board = [
        [0, 1, 0],
        [0, 1, 0],
        [0, 1, 0],
      ];

      const next1 = computeNextState(blinker1);
      expect(boardsEqual(next1, blinker2)).toBe(true);

      const next2 = computeNextState(blinker2);
      expect(boardsEqual(next2, blinker1)).toBe(true);
    });

    test('underpopulation - live cell with fewer than 2 neighbors dies', () => {
      // Single live cell (0 neighbors) should die
      const singleCell: Board = [[1]];

      const next = computeNextState(singleCell);
      expect(next[0][0]).toBe(0);
    });

    test('overpopulation - live cell with more than 3 neighbors dies', () => {
      // Live cell with 4 neighbors should die
      const overpopulated: Board = [
        [1, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
      ];

      const next = computeNextState(overpopulated);
      expect(next[0][1]).toBe(0); // Center cell should die
    });

    test('reproduction - dead cell with exactly 3 neighbors becomes alive', () => {
      // Dead cell with 3 neighbors should become alive
      const reproduction: Board = [
        [1, 1, 0],
        [1, 0, 0],
        [0, 0, 0],
      ];

      const next = computeNextState(reproduction);
      expect(next[1][1]).toBe(1); // Dead cell at (1,1) should become alive
    });

    test('survival - live cell with 2-3 neighbors survives', () => {
      // Live cell with 2 neighbors should survive
      const survival2: Board = [
        [1, 1, 0],
        [1, 0, 0],
        [0, 0, 0],
      ];

      const next = computeNextState(survival2);
      expect(next[0][0]).toBe(1); // Should survive

      // Live cell with 3 neighbors should survive
      const survival3: Board = [
        [1, 1, 1],
        [1, 0, 0],
        [0, 0, 0],
      ];

      const next2 = computeNextState(survival3);
      expect(next2[0][1]).toBe(1); // Should survive
    });

    test('empty board - should remain empty', () => {
      const empty: Board = [];
      const next = computeNextState(empty);
      expect(next).toEqual([]);
    });

    test('all dead board - should remain all dead', () => {
      const allDead: Board = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];

      const next = computeNextState(allDead);
      expect(boardsEqual(next, allDead)).toBe(true);
    });
  });

  describe('boardsEqual', () => {
    test('identical boards should be equal', () => {
      const board1: Board = [
        [1, 0],
        [0, 1],
      ];
      const board2: Board = [
        [1, 0],
        [0, 1],
      ];

      expect(boardsEqual(board1, board2)).toBe(true);
    });

    test('different boards should not be equal', () => {
      const board1: Board = [
        [1, 0],
        [0, 1],
      ];
      const board2: Board = [
        [1, 1],
        [0, 1],
      ];

      expect(boardsEqual(board1, board2)).toBe(false);
    });

    test('different sized boards should not be equal', () => {
      const board1: Board = [[1, 0]];
      const board2: Board = [
        [1, 0],
        [0, 0],
      ];

      expect(boardsEqual(board1, board2)).toBe(false);
    });
  });

  describe('findFinalState', () => {
    test('block pattern should find stable state immediately', () => {
      const block: Board = [
        [1, 1],
        [1, 1],
      ];

      const result = findFinalState(block, 10);
      expect(result.isStable).toBe(true);
      expect(result.step).toBe(0); // Already stable
      expect(result.isCyclic).toBe(false);
    });

    test('blinker pattern should detect cycle', () => {
      const blinker: Board = [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ];

      const result = findFinalState(blinker, 10);
      expect(result.isCyclic).toBe(true);
      expect(result.isStable).toBe(false);
    });

    test('single cell should die and become stable', () => {
      const singleCell: Board = [[1]];

      const result = findFinalState(singleCell, 10);
      expect(result.isStable).toBe(true);
      expect(result.state[0][0]).toBe(0);
    });

    test('pattern that dies should find stable state', () => {
      // Pattern that dies completely
      const dying: Board = [
        [0, 1, 0],
        [0, 0, 1],
        [0, 0, 0],
      ];

      const result = findFinalState(dying, 10);
      // Should eventually become all dead (stable)
      expect(result.isStable).toBe(true);
    });

    test('maxAttempts should limit iterations', () => {
      const blinker: Board = [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ];

      const result = findFinalState(blinker, 2);
      // Should detect cycle within 2 steps
      expect(result.step).toBeLessThanOrEqual(2);
    });
  });
});
