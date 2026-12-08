import * as SQLite from 'expo-sqlite';

export const DB_NAME = 'narmadapath.db';

/**
 * Bump this and append a migration below. Migrations run in order and are
 * recorded in `user_version`, so an upgrade never re-runs an applied step.
 * Never edit an existing migration — a phone in the field has already run it.
 */
const MIGRATIONS: string[] = [
  // v1 — initial schema
  `
  CREATE TABLE meta (
    key   TEXT PRIMARY KEY NOT NULL,
    value TEXT
  );

  CREATE TABLE journeys (
    id            TEXT PRIMARY KEY NOT NULL,
    name          TEXT NOT NULL,
    start_date    TEXT NOT NULL,
    start_lat     REAL,
    start_lng     REAL,
    start_place   TEXT,
    estimated_km  REAL,
    status        TEXT NOT NULL DEFAULT 'active',
    created_at    TEXT NOT NULL
  );

  CREATE TABLE entries (
    id              TEXT PRIMARY KEY NOT NULL,
    journey_id      TEXT NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,
    local_date      TEXT NOT NULL,
    captured_at     TEXT NOT NULL,
    lat             REAL,
    lng             REAL,
    accuracy        REAL,
    location_source TEXT NOT NULL DEFAULT 'none',
    place_name      TEXT,
    mode            TEXT NOT NULL DEFAULT 'walk',
    note            TEXT,
    halt_place      TEXT,
    created_at      TEXT NOT NULL,
    updated_at      TEXT NOT NULL
  );
  CREATE INDEX entries_journey_date ON entries(journey_id, local_date);
  CREATE INDEX entries_journey_time ON entries(journey_id, captured_at);

  CREATE TABLE photos (
    id            TEXT PRIMARY KEY NOT NULL,
    entry_id      TEXT NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    journey_id    TEXT NOT NULL,
    source_uri    TEXT NOT NULL,
    thumb_uri     TEXT,
    file_name     TEXT,
    size_bytes    INTEGER,
    mime          TEXT,
    sha256        TEXT,
    width         INTEGER,
    height        INTEGER,
    captured_at   TEXT,
    lat           REAL,
    lng           REAL,
    caption       TEXT,
    backup_status TEXT NOT NULL DEFAULT 'pending',
    tg_file_id    TEXT,
    tg_message_id INTEGER,
    attempts      INTEGER NOT NULL DEFAULT 0,
    last_error    TEXT,
    created_at    TEXT NOT NULL
  );
  -- Picking the same gallery image into the same entry twice is a no-op, which
  -- is what the user asked for: no duplicate images.
  CREATE UNIQUE INDEX photos_entry_source ON photos(entry_id, source_uri);
  CREATE INDEX photos_backup_status ON photos(backup_status);
  CREATE INDEX photos_entry ON photos(entry_id);
  `,
];

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  // WAL keeps writes durable and fast; a mid-write crash must not cost a day's
  // entry. foreign_keys is per-connection, so it is set on every open.
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;',
  );
  const current = row?.user_version ?? 0;

  for (let version = current; version < MIGRATIONS.length; version++) {
    await db.withExclusiveTransactionAsync(async (tx) => {
      await tx.execAsync(MIGRATIONS[version]);
    });
    // PRAGMA cannot be parameterised, and `version` is a loop index — not input.
    await db.execAsync(`PRAGMA user_version = ${version + 1};`);
  }
}

/** Opens (once) and migrates the database. Safe to call from anywhere. */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME).then(async (db) => {
      await migrate(db);
      return db;
    });
    // A failed open must not be cached, or the app is permanently broken.
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

/**
 * Sortable, collision-resistant local id: millisecond timestamp in base36 plus
 * 12 random chars. Rows are created by one device at human speed, so this is
 * ample — and it keeps ids time-ordered, which makes debugging an export easy.
 */
export function newId(): string {
  const time = Date.now().toString(36).padStart(9, '0');
  let rand = '';
  for (let i = 0; i < 12; i++) {
    rand += Math.floor(Math.random() * 36).toString(36);
  }
  return `${time}${rand}`;
}
