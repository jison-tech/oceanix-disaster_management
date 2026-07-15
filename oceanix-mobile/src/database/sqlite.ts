import * as SQLite from "expo-sqlite";
import type { PendingAction } from "../types/models";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("oceanix.db");
  }
  const db = await dbPromise;

  // Init tables once
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS pending_actions (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      payload TEXT NOT NULL,
      createdAt INTEGER NOT NULL
    );
  `);

  return db;
}

export async function enqueuePendingAction(action: PendingAction) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO pending_actions (id, type, payload, createdAt) VALUES (?, ?, ?, ?);`,
    [action.id, action.type, action.payload, action.createdAt]
  );
}

export async function listPendingActions(): Promise<PendingAction[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<PendingAction>(
    `SELECT id, type, payload, createdAt FROM pending_actions ORDER BY createdAt ASC;`
  );
  return rows ?? [];
}

export async function deletePendingAction(id: string) {
  const db = await getDb();
  await db.runAsync(`DELETE FROM pending_actions WHERE id = ?;`, [id]);
}

export async function countPendingActions(): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) as c FROM pending_actions;`
  );
  return row?.c ?? 0;
}