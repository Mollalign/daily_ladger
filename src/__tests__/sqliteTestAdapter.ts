import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteBindParams, SQLiteExecutor, SQLiteRunResult } from '@/src/database/types';

function toNodeSqliteParams(params: SQLiteBindParams): SQLInputValue[] {
  return params.map((value) => value as SQLInputValue);
}

/**
 * Test adapter backed by Node's built-in SQLite engine (`node:sqlite`).
 * Executes real SQLite queries with the exact SQLiteExecutor contract used by expo-sqlite.
 */
export class NodeSQLiteTestAdapter implements SQLiteExecutor {
  private db: DatabaseSync;

  constructor(filename: string = ':memory:') {
    this.db = new DatabaseSync(filename);
  }

  async execAsync(source: string): Promise<void> {
    this.db.exec(source);
  }

  async runAsync(source: string, params: SQLiteBindParams): Promise<SQLiteRunResult> {
    const stmt = this.db.prepare(source);
    const result = stmt.run(...toNodeSqliteParams(params));
    return {
      lastInsertRowId: Number(result.lastInsertRowid),
      changes: Number(result.changes),
    };
  }

  async getFirstAsync<T>(source: string, params: SQLiteBindParams): Promise<T | null> {
    const stmt = this.db.prepare(source);
    const row = stmt.get(...toNodeSqliteParams(params));
    return (row as T | undefined) ?? null;
  }

  async getAllAsync<T>(source: string, params: SQLiteBindParams): Promise<T[]> {
    const stmt = this.db.prepare(source);
    const rows = stmt.all(...toNodeSqliteParams(params));
    return rows as T[];
  }

  async closeAsync(): Promise<void> {
    this.db.close();
  }
}
