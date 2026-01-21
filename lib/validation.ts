import { Board } from "./types";

export function validateBoard(board: unknown): board is Board {
  if (!Array.isArray(board)) {
    return false;
  }

  if (board.length === 0) {
    return false;
  }

  const firstRowLength = board[0]?.length;
  if (!firstRowLength || firstRowLength === 0) {
    return false;
  }

  for (const row of board) {
    if (!Array.isArray(row)) {
      return false;
    }

    if (row.length !== firstRowLength) {
      return false;
    }

    for (const cell of row) {
      if (cell !== 0 && cell !== 1) {
        return false;
      }
    }
  }

  return true;
}

export function validatePositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}
