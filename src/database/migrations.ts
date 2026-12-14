import { ENTRIES_TABLE, SETTINGS_TABLE } from '@/src/constants/database';
import type { SQLiteExecutor } from './types';

interface PragmaUserVersionRow {
  user_version: number;
}

const CREATE_ENTRIES_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS ${ENTRIES_TABLE} (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('INCOME', 'EXPENSE')),
    item TEXT NOT NULL,
    qty INTEGER NOT NULL CHECK(qty > 0),
    unit REAL NOT NULL CHECK(unit >= 0),
    total REAL NOT NULL CHECK(total >= 0)
  );

  CREATE INDEX IF NOT EXISTS idx_entries_date_id
    ON ${ENTRIES_TABLE} (date DESC, id DESC);

  CREATE INDEX IF NOT EXISTS idx_entries_date_type
    ON ${ENTRIES_TABLE} (date, type);
`;

const CREATE_SETTINGS_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS ${SETTINGS_TABLE} (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;

/**
 * Applies versioned schema migrations safely on startup.
 */
export async function runMigrations(db: SQLiteExecutor): Promise<void> {
  const versionRow = await db.getFirstAsync<PragmaUserVersionRow>('PRAGMA user_version;', []);
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion < 1) {
    await db.execAsync(CREATE_ENTRIES_SCHEMA_SQL);
    await db.execAsync('PRAGMA user_version = 1;');
  }

  if (currentVersion < 2) {
    await db.execAsync(CREATE_SETTINGS_SCHEMA_SQL);
    await db.execAsync('PRAGMA user_version = 2;');
  }
}
