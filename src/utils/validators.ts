import { Board } from "../types/models";

export function validateBoard(inputBoard: unknown): inputBoard is Board {
  if (!Array.isArray(inputBoard)) {
    return false;
  }

  if (inputBoard.length === 0) {
    return false;
  }

  const firstRowColumnCount = inputBoard[0]?.length;
  if (!firstRowColumnCount || firstRowColumnCount === 0) {
    return false;
  }

  for (const boardRow of inputBoard) {
    if (!Array.isArray(boardRow)) {
      return false;
    }

    if (boardRow.length !== firstRowColumnCount) {
      return false;
    }

    for (const cellValue of boardRow) {
      if (cellValue !== 0 && cellValue !== 1) {
        return false;
      }
    }
  }

  return true;
}

export function validatePositiveInteger(
  inputValue: unknown
): inputValue is number {
  return (
    typeof inputValue === "number" &&
    Number.isInteger(inputValue) &&
    inputValue > 0
  );
}
