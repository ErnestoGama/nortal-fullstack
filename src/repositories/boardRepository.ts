import Database from "better-sqlite3";
import { Board, BoardState } from "../types/models";
import path from "path";

const databaseFilePath = path.join(process.cwd(), "game_of_life.db");

let databaseInstance: Database.Database;

export function getDatabaseConnection(): Database.Database {
  if (!databaseInstance) {
    databaseInstance = new Database(databaseFilePath);
    initializeDatabaseSchema(databaseInstance);
  }
  return databaseInstance;
}

function initializeDatabaseSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS boards (
      id TEXT PRIMARY KEY,
      state TEXT NOT NULL,
      step INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  database.exec(`
    CREATE TABLE IF NOT EXISTS board_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      board_id TEXT NOT NULL,
      state TEXT NOT NULL,
      step INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
    )
  `);

  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_board_history_board_id ON board_history(board_id);
    CREATE INDEX IF NOT EXISTS idx_board_history_step ON board_history(board_id, step);
  `);
}

export function createBoard(boardState: Board): string {
  const database = getDatabaseConnection();
  const boardId = generateUniqueBoardId();
  const serializedState = JSON.stringify(boardState);

  database
    .prepare(
      `
    INSERT INTO boards (id, state, step, created_at, updated_at)
    VALUES (?, ?, 0, datetime('now'), datetime('now'))
  `
    )
    .run(boardId, serializedState);

  database
    .prepare(
      `
    INSERT INTO board_history (board_id, state, step)
    VALUES (?, ?, 0)
  `
    )
    .run(boardId, serializedState);

  return boardId;
}

export function getBoardById(boardId: string): BoardState | null {
  const database = getDatabaseConnection();
  const resultRow = database
    .prepare(
      "SELECT id, state, step, created_at FROM boards WHERE id = ?"
    )
    .get(boardId) as
    | {
        id: string;
        state: string;
        step: number;
        created_at: string;
      }
    | undefined;

  if (!resultRow) {
    return null;
  }

  return {
    id: resultRow.id,
    state: JSON.parse(resultRow.state),
    step: resultRow.step,
    createdAt: resultRow.created_at,
  };
}

export function updateBoardState(
  boardId: string,
  boardState: Board,
  stepNumber: number
): void {
  const database = getDatabaseConnection();
  const serializedState = JSON.stringify(boardState);

  database
    .prepare(
      `
    UPDATE boards 
    SET state = ?, step = ?, updated_at = datetime('now')
    WHERE id = ?
  `
    )
    .run(serializedState, stepNumber, boardId);

  database
    .prepare(
      `
    INSERT INTO board_history (board_id, state, step)
    VALUES (?, ?, ?)
  `
    )
    .run(boardId, serializedState, stepNumber);
}

export function getBoardStateAtStep(
  boardId: string,
  stepNumber: number
): Board | null {
  const database = getDatabaseConnection();
  const resultRow = database
    .prepare(
      "SELECT state FROM board_history WHERE board_id = ? AND step = ?"
    )
    .get(boardId, stepNumber) as
    | {
        state: string;
      }
    | undefined;

  if (!resultRow) {
    return null;
  }

  return JSON.parse(resultRow.state);
}

function generateUniqueBoardId(): string {
  return `board_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}
