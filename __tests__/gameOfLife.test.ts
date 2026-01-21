import {
  computeNextState,
  areBoardsEqual,
  findFinalState,
} from "@/src/core/gameOfLife";
import { Board } from "@/src/types/models";

describe("Game of Life Engine", () => {
  describe("computeNextState", () => {
    test("block stable pattern - should not change", () => {
      const blockPattern: Board = [
        [1, 1],
        [1, 1],
      ];

      const nextGeneration = computeNextState(blockPattern);
      expect(areBoardsEqual(blockPattern, nextGeneration)).toBe(true);
    });

    test("blinker oscillator - should alternate", () => {
      const blinkerHorizontal: Board = [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ];

      const blinkerVertical: Board = [
        [0, 1, 0],
        [0, 1, 0],
        [0, 1, 0],
      ];

      const nextFromHorizontal = computeNextState(blinkerHorizontal);
      expect(areBoardsEqual(nextFromHorizontal, blinkerVertical)).toBe(true);

      const nextFromVertical = computeNextState(blinkerVertical);
      expect(areBoardsEqual(nextFromVertical, blinkerHorizontal)).toBe(true);
    });

    test("underpopulation - live cell with fewer than 2 neighbors dies", () => {
      const singleLiveCell: Board = [[1]];

      const nextGeneration = computeNextState(singleLiveCell);
      expect(nextGeneration[0][0]).toBe(0);
    });

    test("overpopulation - live cell with more than 3 neighbors dies", () => {
      const overpopulatedBoard: Board = [
        [1, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
      ];

      const nextGeneration = computeNextState(overpopulatedBoard);
      expect(nextGeneration[0][1]).toBe(0);
    });

    test("reproduction - dead cell with exactly 3 neighbors becomes alive", () => {
      const reproductionBoard: Board = [
        [1, 1, 0],
        [1, 0, 0],
        [0, 0, 0],
      ];

      const nextGeneration = computeNextState(reproductionBoard);
      expect(nextGeneration[1][1]).toBe(1);
    });

    test("survival - live cell with 2-3 neighbors survives", () => {
      const survivalWithTwoNeighbors: Board = [
        [1, 1, 0],
        [1, 0, 0],
        [0, 0, 0],
      ];

      const nextGeneration = computeNextState(survivalWithTwoNeighbors);
      expect(nextGeneration[0][0]).toBe(1);

      const survivalWithThreeNeighbors: Board = [
        [1, 1, 1],
        [1, 0, 0],
        [0, 0, 0],
      ];

      const nextGeneration2 = computeNextState(survivalWithThreeNeighbors);
      expect(nextGeneration2[0][1]).toBe(1);
    });

    test("empty board - should remain empty", () => {
      const emptyBoard: Board = [];
      const nextGeneration = computeNextState(emptyBoard);
      expect(nextGeneration).toEqual([]);
    });

    test("all dead board - should remain all dead", () => {
      const allDeadBoard: Board = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];

      const nextGeneration = computeNextState(allDeadBoard);
      expect(areBoardsEqual(nextGeneration, allDeadBoard)).toBe(true);
    });
  });

  describe("areBoardsEqual", () => {
    test("identical boards should be equal", () => {
      const firstBoard: Board = [
        [1, 0],
        [0, 1],
      ];
      const secondBoard: Board = [
        [1, 0],
        [0, 1],
      ];

      expect(areBoardsEqual(firstBoard, secondBoard)).toBe(true);
    });

    test("different boards should not be equal", () => {
      const firstBoard: Board = [
        [1, 0],
        [0, 1],
      ];
      const secondBoard: Board = [
        [1, 1],
        [0, 1],
      ];

      expect(areBoardsEqual(firstBoard, secondBoard)).toBe(false);
    });

    test("different sized boards should not be equal", () => {
      const firstBoard: Board = [[1, 0]];
      const secondBoard: Board = [
        [1, 0],
        [0, 0],
      ];

      expect(areBoardsEqual(firstBoard, secondBoard)).toBe(false);
    });
  });

  describe("findFinalState", () => {
    test("block pattern should find stable state immediately", () => {
      const blockPattern: Board = [
        [1, 1],
        [1, 1],
      ];

      const result = findFinalState(blockPattern, 10);
      expect(result.isStable).toBe(true);
      expect(result.step).toBe(0);
      expect(result.isCyclic).toBe(false);
    });

    test("blinker pattern should detect cycle", () => {
      const blinkerPattern: Board = [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ];

      const result = findFinalState(blinkerPattern, 10);
      expect(result.isCyclic).toBe(true);
      expect(result.isStable).toBe(false);
    });

    test("single cell should die and become stable", () => {
      const singleCell: Board = [[1]];

      const result = findFinalState(singleCell, 10);
      expect(result.isStable).toBe(true);
      expect(result.state[0][0]).toBe(0);
    });

    test("pattern that dies should find stable state", () => {
      const dyingPattern: Board = [
        [0, 1, 0],
        [0, 0, 1],
        [0, 0, 0],
      ];

      const result = findFinalState(dyingPattern, 10);
      expect(result.isStable).toBe(true);
    });

    test("maxAttempts should limit iterations", () => {
      const blinkerPattern: Board = [
        [0, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
      ];

      const result = findFinalState(blinkerPattern, 2);
      expect(result.step).toBeLessThanOrEqual(2);
    });
  });
});
