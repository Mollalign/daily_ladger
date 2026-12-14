export type SQLiteBindPrimitive = string | number | null | Uint8Array;
export type SQLiteBindParams = SQLiteBindPrimitive[];

export interface SQLiteRunResult {
  lastInsertRowId: number;
  changes: number;
}

/**
 * Minimal async SQLite interface satisfied directly by expo-sqlite's SQLiteDatabase
 * and by Node's SQLite test adapter.
 */
export interface SQLiteExecutor {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, params: SQLiteBindParams): Promise<SQLiteRunResult>;
  getFirstAsync<T>(source: string, params: SQLiteBindParams): Promise<T | null>;
  getAllAsync<T>(source: string, params: SQLiteBindParams): Promise<T[]>;
  closeAsync?: () => Promise<void>;
}
