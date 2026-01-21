import Database from "better-sqlite3";
import { Board, BoardState } from "./types";
import path from "path";

const dbPath = path.join(process.cwd(), "game_of_life.db");

let db: Database.Database;

export function getDatabase(): Database.Database {
  if (!db) {
    db = new Database(dbPath);
    initializeDatabase(db);
  }
  return db;
}

function initializeDatabase(database: Database.Database) {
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

export function createBoard(board: Board): string {
  const db = getDatabase();
  const id = generateBoardId();
  const stateJson = JSON.stringify(board);

  db.prepare(
    `
    INSERT INTO boards (id, state, step, created_at, updated_at)
    VALUES (?, ?, 0, datetime('now'), datetime('now'))
  `
  ).run(id, stateJson);

  db.prepare(
    `
    INSERT INTO board_history (board_id, state, step)
    VALUES (?, ?, 0)
  `
  ).run(id, stateJson);

  return id;
}

export function getBoard(id: string): BoardState | null {
  const db = getDatabase();
  const row = db
    .prepare("SELECT id, state, step, created_at FROM boards WHERE id = ?")
    .get(id) as
    | {
        id: string;
        state: string;
        step: number;
        created_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    state: JSON.parse(row.state),
    step: row.step,
    createdAt: row.created_at,
  };
}

export function updateBoard(id: string, state: Board, step: number): void {
  const db = getDatabase();
  const stateJson = JSON.stringify(state);

  db.prepare(
    `
    UPDATE boards 
    SET state = ?, step = ?, updated_at = datetime('now')
    WHERE id = ?
  `
  ).run(stateJson, step, id);

  db.prepare(
    `
    INSERT INTO board_history (board_id, state, step)
    VALUES (?, ?, ?)
  `
  ).run(id, stateJson, step);
}

export function getBoardAtStep(id: string, step: number): Board | null {
  const db = getDatabase();
  const row = db
    .prepare("SELECT state FROM board_history WHERE board_id = ? AND step = ?")
    .get(id, step) as
    | {
        state: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  return JSON.parse(row.state);
}

function generateBoardId(): string {
  return `board_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}
