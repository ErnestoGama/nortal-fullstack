import { Board } from "../types/models";

function countLiveNeighbors(
  currentBoard: Board,
  rowIndex: number,
  columnIndex: number
): number {
  const totalRows = currentBoard.length;
  const totalColumns = currentBoard[0]?.length || 0;
  let liveNeighborCount = 0;

  for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
    for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
      if (rowOffset === 0 && columnOffset === 0) continue;

      const neighborRow = rowIndex + rowOffset;
      const neighborColumn = columnIndex + columnOffset;

      if (
        neighborRow >= 0 &&
        neighborRow < totalRows &&
        neighborColumn >= 0 &&
        neighborColumn < totalColumns
      ) {
        liveNeighborCount += currentBoard[neighborRow][neighborColumn];
      }
    }
  }

  return liveNeighborCount;
}

export function computeNextState(currentBoard: Board): Board {
  if (currentBoard.length === 0 || currentBoard[0]?.length === 0) {
    return currentBoard;
  }

  const totalRows = currentBoard.length;
  const totalColumns = currentBoard[0].length;
  const nextGeneration: Board = [];

  for (let rowIndex = 0; rowIndex < totalRows; rowIndex++) {
    nextGeneration[rowIndex] = [];
    for (let columnIndex = 0; columnIndex < totalColumns; columnIndex++) {
      const liveNeighborCount = countLiveNeighbors(
        currentBoard,
        rowIndex,
        columnIndex
      );
      const isCellAlive = currentBoard[rowIndex][columnIndex] === 1;

      if (isCellAlive) {
        nextGeneration[rowIndex][columnIndex] =
          liveNeighborCount === 2 || liveNeighborCount === 3 ? 1 : 0;
      } else {
        nextGeneration[rowIndex][columnIndex] = liveNeighborCount === 3 ? 1 : 0;
      }
    }
  }

  return nextGeneration;
}

export function areBoardsEqual(firstBoard: Board, secondBoard: Board): boolean {
  if (firstBoard.length !== secondBoard.length) return false;
  if (firstBoard.length === 0) return true;

  const columnCount = firstBoard[0].length;
  if (secondBoard[0]?.length !== columnCount) return false;

  for (let rowIndex = 0; rowIndex < firstBoard.length; rowIndex++) {
    for (let columnIndex = 0; columnIndex < columnCount; columnIndex++) {
      if (
        firstBoard[rowIndex][columnIndex] !==
        secondBoard[rowIndex][columnIndex]
      ) {
        return false;
      }
    }
  }

  return true;
}

export function findFinalState(
  initialBoard: Board,
  maximumAttempts: number
): {
  state: Board;
  step: number;
  isStable: boolean;
  isCyclic: boolean;
} {
  const previousStates: Board[] = [JSON.parse(JSON.stringify(initialBoard))];
  let currentState = initialBoard;

  for (let stepNumber = 1; stepNumber <= maximumAttempts; stepNumber++) {
    const nextState = computeNextState(currentState);

    if (areBoardsEqual(currentState, nextState)) {
      return {
        state: currentState,
        step: stepNumber - 1,
        isStable: true,
        isCyclic: false,
      };
    }

    for (let stateIndex = 0; stateIndex < previousStates.length; stateIndex++) {
      if (areBoardsEqual(previousStates[stateIndex], nextState)) {
        return {
          state: nextState,
          step: stepNumber,
          isStable: false,
          isCyclic: true,
        };
      }
    }

    previousStates.push(JSON.parse(JSON.stringify(nextState)));
    currentState = nextState;
  }

  return {
    state: currentState,
    step: maximumAttempts,
    isStable: false,
    isCyclic: false,
  };
}
