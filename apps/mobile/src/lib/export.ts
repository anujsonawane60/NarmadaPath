import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { DB_NAME, getDb } from '../db';
import {
  getActiveJourney,
  listAllPhotos,
  listEntries,
} from '../db/repo';
import { istDate } from './time';

/**
 * Export is the real safety net for this project: there is no server, so a lost
 * or broken phone means a lost pilgrimage unless a copy exists elsewhere. Two
 * formats are offered deliberately —
 *
 * - `.db` is the exact SQLite file. Complete and restorable, but needs a tool
 *   to read.
 * - `.json` is readable in any text editor or browser twenty years from now,
 *   which matters more than convenience for a family archive.
 */

/**
 * Flushes the write-ahead log into the main database file.
 *
 * Without this, a copy of `narmadapath.db` can be missing the most recent
 * entries — they would still be sitting in the `-wal` sidecar file, which we do
 * not copy. Exporting an export that silently omits today's entry would be the
 * worst possible bug in this app.
 */
async function checkpointWal(): Promise<void> {
  const db = await getDb();
  await db.execAsync('PRAGMA wal_checkpoint(TRUNCATE);');
}

function databaseFile(): File {
  // expo-sqlite stores databases under <documents>/SQLite/.
  return new File(Paths.document, 'SQLite', DB_NAME);
}

async function share(file: File, mimeType: string, title: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device');
  }
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: title, UTI: mimeType });
}

/** Copies the live database to a dated filename and opens the share sheet. */
export async function exportDatabase(): Promise<string> {
  await checkpointWal();

  const source = databaseFile();
  if (!source.exists) throw new Error('Database file not found');

  const target = new File(Paths.cache, `narmadapath-${istDate()}.db`);
  if (target.exists) target.delete();
  await source.copy(target);

  await share(target, 'application/x-sqlite3', 'NarmadaPath backup');
  return target.uri;
}

type ExportBundle = {
  app: string;
  schemaVersion: number;
  exportedAt: string;
  journey: unknown;
  entries: unknown[];
  photos: unknown[];
};

/**
 * A single self-describing JSON document. Photo rows include `source_uri` and
 * `tg_file_id` so an original can be located later either on the phone or in
 * the Telegram group.
 */
export async function buildJsonBundle(): Promise<ExportBundle> {
  const journey = await getActiveJourney();
  if (!journey) throw new Error('No journey to export');

  const [entries, photos] = await Promise.all([
    listEntries(journey.id),
    listAllPhotos(journey.id),
  ]);

  const db = await getDb();
  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;',
  );

  return {
    app: 'NarmadaPath',
    schemaVersion: versionRow?.user_version ?? 0,
    exportedAt: new Date().toISOString(),
    journey,
    entries,
    photos,
  };
}

export async function exportJson(): Promise<string> {
  const bundle = await buildJsonBundle();

  const target = new File(Paths.cache, `narmadapath-${istDate()}.json`);
  if (target.exists) target.delete();
  target.create();
  await target.write(JSON.stringify(bundle, null, 2));

  await share(target, 'application/json', 'NarmadaPath data');
  return target.uri;
}

/** Row counts shown next to the export buttons so the user sees what they get. */
export async function exportPreview(): Promise<{
  entries: number;
  photos: number;
  sizeBytes: number | null;
}> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ entries: number; photos: number }>(
    'SELECT (SELECT COUNT(*) FROM entries) AS entries, (SELECT COUNT(*) FROM photos) AS photos;',
  );
  let sizeBytes: number | null = null;
  try {
    const file = databaseFile();
    sizeBytes = file.exists ? file.size : null;
  } catch {
    sizeBytes = null;
  }
  return {
    entries: row?.entries ?? 0,
    photos: row?.photos ?? 0,
    sizeBytes,
  };
}
