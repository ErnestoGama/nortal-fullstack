import { Board } from "./types";

function countLiveNeighbors(board: Board, row: number, col: number): number {
  const rows = board.length;
  const cols = board[0]?.length || 0;
  let count = 0;

  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      if (i === 0 && j === 0) continue;

      const newRow = row + i;
      const newCol = col + j;

      if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
        count += board[newRow][newCol];
      }
    }
  }

  return count;
}

export function computeNextState(board: Board): Board {
  if (board.length === 0 || board[0]?.length === 0) {
    return board;
  }

  const rows = board.length;
  const cols = board[0].length;
  const nextBoard: Board = [];

  for (let row = 0; row < rows; row++) {
    nextBoard[row] = [];
    for (let col = 0; col < cols; col++) {
      const liveNeighbors = countLiveNeighbors(board, row, col);
      const currentCell = board[row][col];

      if (currentCell === 1) {
        nextBoard[row][col] =
          liveNeighbors === 2 || liveNeighbors === 3 ? 1 : 0;
      } else {
        nextBoard[row][col] = liveNeighbors === 3 ? 1 : 0;
      }
    }
  }

  return nextBoard;
}

export function boardsEqual(board1: Board, board2: Board): boolean {
  if (board1.length !== board2.length) return false;
  if (board1.length === 0) return true;

  const cols = board1[0].length;
  if (board2[0]?.length !== cols) return false;

  for (let row = 0; row < board1.length; row++) {
    for (let col = 0; col < cols; col++) {
      if (board1[row][col] !== board2[row][col]) {
        return false;
      }
    }
  }

  return true;
}

export function findFinalState(
  board: Board,
  maxAttempts: number
): { state: Board; step: number; isStable: boolean; isCyclic: boolean } {
  const seen: Board[] = [JSON.parse(JSON.stringify(board))];
  let current = board;

  for (let step = 1; step <= maxAttempts; step++) {
    const next = computeNextState(current);

    if (boardsEqual(current, next)) {
      return {
        state: current,
        step: step - 1,
        isStable: true,
        isCyclic: false,
      };
    }

    for (let i = 0; i < seen.length; i++) {
      if (boardsEqual(seen[i], next)) {
        return { state: next, step, isStable: false, isCyclic: true };
      }
    }

    seen.push(JSON.parse(JSON.stringify(next)));
    current = next;
  }

  return {
    state: current,
    step: maxAttempts,
    isStable: false,
    isCyclic: false,
  };
}
