import Database from 'better-sqlite3';

export function createDb(dbPath: string): Database.Database {
  const db = new Database(dbPath);
  // Why: WAL mode improves concurrent local read performance and crash safety for on-device storage.
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS essentials_cadence (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      label TEXT NOT NULL,
      cadence_days INTEGER NOT NULL,
      last_bought_at TEXT NOT NULL,
      is_pet_essential INTEGER NOT NULL DEFAULT 0,
      estimated_remaining_pct INTEGER NOT NULL DEFAULT 100
    );
    CREATE TABLE IF NOT EXISTS household_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  return db;
}
