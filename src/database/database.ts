import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME } from '@/src/constants/database';
import { runMigrations } from './migrations';
import type { SQLiteExecutor } from './types';

let dbInstance: SQLiteExecutor | null = null;
let initPromise: Promise<SQLiteExecutor> | null = null;

/**
 * Safely opens the SQLite database once, configures journal mode,
 * and runs schema migrations before any repository query executes.
 */
export async function initializeDatabase(): Promise<SQLiteExecutor> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await db.execAsync('PRAGMA journal_mode = WAL;');
      await runMigrations(db);
      dbInstance = db;
      return db;
    } catch (error) {
      initPromise = null;
      dbInstance = null;
      if (__DEV__) {
        console.error('[DailyLedger] Failed to initialize SQLite database:', error);
      }
      throw new Error('Unable to initialize local storage.');
    }
  })();

  return initPromise;
}

/**
 * Returns the initialized database instance, initializing it first if needed.
 */
export async function getDatabase(): Promise<SQLiteExecutor> {
  if (dbInstance) {
    return dbInstance;
  }
  return initializeDatabase();
}

/**
 * Closes the active database connection and clears cached state.
 */
export async function closeDatabase(): Promise<void> {
  const current = dbInstance;
  dbInstance = null;
  initPromise = null;
  if (current?.closeAsync) {
    await current.closeAsync();
  }
}
