import { getDb, newId } from './index';
import type {
  BackupStatus,
  DaySummary,
  Entry,
  EntryWithPhotos,
  Journey,
  JourneyStats,
  Photo,
  PhotoCounts,
  TravelMode,
} from './types';
import { chainDistanceMeters, type LatLng } from '../lib/geo';
import { istDate, journeyDay, nowIso } from '../lib/time';

/* ------------------------------------------------------------------ meta --- */

export async function getMeta(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string | null }>(
    'SELECT value FROM meta WHERE key = ?;',
    [key],
  );
  return row?.value ?? null;
}

export async function setMeta(key: string, value: string | null): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
    [key, value],
  );
}

/* -------------------------------------------------------------- journeys --- */

export async function getActiveJourney(): Promise<Journey | null> {
  const db = await getDb();
  return (
    (await db.getFirstAsync<Journey>(
      "SELECT * FROM journeys WHERE status = 'active' ORDER BY created_at DESC LIMIT 1;",
    )) ?? null
  );
}

export async function createJourney(input: {
  name: string;
  start_date: string;
  start_lat?: number | null;
  start_lng?: number | null;
  start_place?: string | null;
  estimated_km?: number | null;
}): Promise<Journey> {
  const db = await getDb();
  const journey: Journey = {
    id: newId(),
    name: input.name,
    start_date: input.start_date,
    start_lat: input.start_lat ?? null,
    start_lng: input.start_lng ?? null,
    start_place: input.start_place ?? null,
    estimated_km: input.estimated_km ?? null,
    status: 'active',
    created_at: nowIso(),
  };
  await db.runAsync(
    `INSERT INTO journeys
       (id, name, start_date, start_lat, start_lng, start_place, estimated_km, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      journey.id,
      journey.name,
      journey.start_date,
      journey.start_lat,
      journey.start_lng,
      journey.start_place,
      journey.estimated_km,
      journey.status,
      journey.created_at,
    ],
  );
  return journey;
}

export async function updateJourney(
  id: string,
  patch: Partial<Pick<Journey, 'name' | 'estimated_km' | 'status' | 'start_date'>>,
): Promise<void> {
  const fields = Object.keys(patch) as (keyof typeof patch)[];
  if (fields.length === 0) return;
  const db = await getDb();
  const setClause = fields.map((f) => `${f} = ?`).join(', ');
  await db.runAsync(`UPDATE journeys SET ${setClause} WHERE id = ?;`, [
    ...fields.map((f) => patch[f] ?? null),
    id,
  ]);
}

/* --------------------------------------------------------------- entries --- */

export async function listEntries(journeyId: string): Promise<Entry[]> {
  const db = await getDb();
  return db.getAllAsync<Entry>(
    'SELECT * FROM entries WHERE journey_id = ? ORDER BY captured_at ASC;',
    [journeyId],
  );
}

export async function listEntriesForDate(
  journeyId: string,
  localDate: string,
): Promise<Entry[]> {
  const db = await getDb();
  return db.getAllAsync<Entry>(
    'SELECT * FROM entries WHERE journey_id = ? AND local_date = ? ORDER BY captured_at ASC;',
    [journeyId, localDate],
  );
}

export async function getEntry(id: string): Promise<EntryWithPhotos | null> {
  const db = await getDb();
  const entry = await db.getFirstAsync<Entry>(
    'SELECT * FROM entries WHERE id = ?;',
    [id],
  );
  if (!entry) return null;
  const photos = await listPhotosForEntry(id);
  return { ...entry, photos };
}

export type EntryInput = {
  journey_id: string;
  local_date: string;
  captured_at?: string;
  lat?: number | null;
  lng?: number | null;
  accuracy?: number | null;
  location_source?: Entry['location_source'];
  place_name?: string | null;
  mode?: TravelMode;
  note?: string | null;
  halt_place?: string | null;
};

export async function insertEntry(input: EntryInput): Promise<Entry> {
  const db = await getDb();
  const at = nowIso();
  const entry: Entry = {
    id: newId(),
    journey_id: input.journey_id,
    local_date: input.local_date,
    captured_at: input.captured_at ?? at,
    lat: input.lat ?? null,
    lng: input.lng ?? null,
    accuracy: input.accuracy ?? null,
    location_source: input.location_source ?? 'none',
    place_name: input.place_name ?? null,
    mode: input.mode ?? 'walk',
    note: input.note ?? null,
    halt_place: input.halt_place ?? null,
    created_at: at,
    updated_at: at,
  };
  await db.runAsync(
    `INSERT INTO entries
       (id, journey_id, local_date, captured_at, lat, lng, accuracy, location_source,
        place_name, mode, note, halt_place, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      entry.id,
      entry.journey_id,
      entry.local_date,
      entry.captured_at,
      entry.lat,
      entry.lng,
      entry.accuracy,
      entry.location_source,
      entry.place_name,
      entry.mode,
      entry.note,
      entry.halt_place,
      entry.created_at,
      entry.updated_at,
    ],
  );
  return entry;
}

export async function updateEntry(
  id: string,
  patch: Partial<
    Pick<
      Entry,
      | 'lat'
      | 'lng'
      | 'accuracy'
      | 'location_source'
      | 'place_name'
      | 'mode'
      | 'note'
      | 'halt_place'
      | 'local_date'
      | 'captured_at'
    >
  >,
): Promise<void> {
  const fields = Object.keys(patch) as (keyof typeof patch)[];
  if (fields.length === 0) return;
  const db = await getDb();
  const setClause = [...fields.map((f) => `${f} = ?`), 'updated_at = ?'].join(', ');
  await db.runAsync(`UPDATE entries SET ${setClause} WHERE id = ?;`, [
    ...fields.map((f) => patch[f] ?? null),
    nowIso(),
    id,
  ]);
}

/** Cascades to photos via the foreign key. Original gallery files are untouched. */
export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM entries WHERE id = ?;', [id]);
}

/* ---------------------------------------------------------------- photos --- */

export async function listPhotosForEntry(entryId: string): Promise<Photo[]> {
  const db = await getDb();
  return db.getAllAsync<Photo>(
    'SELECT * FROM photos WHERE entry_id = ? ORDER BY created_at ASC;',
    [entryId],
  );
}

export async function listAllPhotos(journeyId: string): Promise<Photo[]> {
  const db = await getDb();
  return db.getAllAsync<Photo>(
    `SELECT p.* FROM photos p
     JOIN entries e ON e.id = p.entry_id
     WHERE p.journey_id = ?
     ORDER BY e.captured_at DESC, p.created_at ASC;`,
    [journeyId],
  );
}

export type PhotoInput = {
  entry_id: string;
  journey_id: string;
  source_uri: string;
  thumb_uri?: string | null;
  file_name?: string | null;
  size_bytes?: number | null;
  mime?: string | null;
  sha256?: string | null;
  width?: number | null;
  height?: number | null;
  captured_at?: string | null;
  lat?: number | null;
  lng?: number | null;
};

/**
 * Returns the new row, or `null` if this exact file is already attached to this
 * entry — re-picking the same image is silently ignored rather than erroring.
 */
export async function insertPhoto(input: PhotoInput): Promise<Photo | null> {
  const db = await getDb();
  const photo: Photo = {
    id: newId(),
    entry_id: input.entry_id,
    journey_id: input.journey_id,
    source_uri: input.source_uri,
    thumb_uri: input.thumb_uri ?? null,
    file_name: input.file_name ?? null,
    size_bytes: input.size_bytes ?? null,
    mime: input.mime ?? null,
    sha256: input.sha256 ?? null,
    width: input.width ?? null,
    height: input.height ?? null,
    captured_at: input.captured_at ?? null,
    lat: input.lat ?? null,
    lng: input.lng ?? null,
    caption: null,
    backup_status: 'pending',
    tg_file_id: null,
    tg_message_id: null,
    attempts: 0,
    last_error: null,
    created_at: nowIso(),
  };
  const result = await db.runAsync(
    `INSERT OR IGNORE INTO photos
       (id, entry_id, journey_id, source_uri, thumb_uri, file_name, size_bytes, mime,
        sha256, width, height, captured_at, lat, lng, caption, backup_status,
        tg_file_id, tg_message_id, attempts, last_error, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      photo.id,
      photo.entry_id,
      photo.journey_id,
      photo.source_uri,
      photo.thumb_uri,
      photo.file_name,
      photo.size_bytes,
      photo.mime,
      photo.sha256,
      photo.width,
      photo.height,
      photo.captured_at,
      photo.lat,
      photo.lng,
      photo.caption,
      photo.backup_status,
      photo.tg_file_id,
      photo.tg_message_id,
      photo.attempts,
      photo.last_error,
      photo.created_at,
    ],
  );
  return result.changes > 0 ? photo : null;
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM photos WHERE id = ?;', [id]);
}

export async function setPhotoCaption(
  id: string,
  caption: string | null,
): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE photos SET caption = ? WHERE id = ?;', [caption, id]);
}

/** Oldest-first so the earliest memories are secured before the newest. */
export async function listPhotosToBackup(limit = 25): Promise<Photo[]> {
  const db = await getDb();
  return db.getAllAsync<Photo>(
    `SELECT * FROM photos
     WHERE backup_status IN ('pending', 'failed')
     ORDER BY attempts ASC, created_at ASC
     LIMIT ?;`,
    [limit],
  );
}

export async function markPhotoSent(
  id: string,
  tgFileId: string,
  tgMessageId: number,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE photos
     SET backup_status = 'sent', tg_file_id = ?, tg_message_id = ?, last_error = NULL
     WHERE id = ?;`,
    [tgFileId, tgMessageId, id],
  );
}

export async function markPhotoStatus(
  id: string,
  status: BackupStatus,
  error?: string | null,
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `UPDATE photos
     SET backup_status = ?, last_error = ?, attempts = attempts + 1
     WHERE id = ?;`,
    [status, error ?? null, id],
  );
}

export async function setPhotoThumb(id: string, thumbUri: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE photos SET thumb_uri = ? WHERE id = ?;', [thumbUri, id]);
}

export async function photoCounts(journeyId: string): Promise<PhotoCounts> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ backup_status: BackupStatus; n: number }>(
    'SELECT backup_status, COUNT(*) AS n FROM photos WHERE journey_id = ? GROUP BY backup_status;',
    [journeyId],
  );
  const counts: PhotoCounts = {
    pending: 0,
    sent: 0,
    failed: 0,
    too_big: 0,
    missing: 0,
    total: 0,
  };
  for (const row of rows) {
    counts[row.backup_status] = row.n;
    counts.total += row.n;
  }
  return counts;
}

/* ------------------------------------------------------- derived summary --- */

function pinsOf(entries: Entry[]): LatLng[] {
  return entries
    .filter((e) => e.lat != null && e.lng != null)
    .map((e) => ({ lat: e.lat as number, lng: e.lng as number }));
}

/**
 * Groups entries into days and attributes distance to each.
 *
 * A day's distance includes the leg from the *previous* day's last pin, so an
 * overnight move is credited to the day it arrives on rather than vanishing.
 * Totals therefore equal the sum of daily distances exactly.
 */
export async function buildDaySummaries(
  journey: Journey,
): Promise<{ days: DaySummary[]; totalMeters: number }> {
  const db = await getDb();
  const entries = await listEntries(journey.id);

  const photoRows = await db.getAllAsync<{ entry_id: string; n: number }>(
    `SELECT entry_id, COUNT(*) AS n FROM photos WHERE journey_id = ? GROUP BY entry_id;`,
    [journey.id],
  );
  const photosByEntry = new Map(photoRows.map((r) => [r.entry_id, r.n]));

  const byDate = new Map<string, Entry[]>();
  for (const entry of entries) {
    const list = byDate.get(entry.local_date);
    if (list) list.push(entry);
    else byDate.set(entry.local_date, [entry]);
  }

  const dates = [...byDate.keys()].sort();
  const days: DaySummary[] = [];
  let previousPin: LatLng | null =
    journey.start_lat != null && journey.start_lng != null
      ? { lat: journey.start_lat, lng: journey.start_lng }
      : null;
  let totalMeters = 0;

  for (const date of dates) {
    const dayEntries = byDate.get(date) as Entry[];
    const pins = pinsOf(dayEntries);
    const chain = previousPin ? [previousPin, ...pins] : pins;
    const distanceMeters = chainDistanceMeters(chain);

    totalMeters += distanceMeters;
    if (pins.length > 0) previousPin = pins[pins.length - 1];

    const modes = [...new Set(dayEntries.map((e) => e.mode))];
    days.push({
      local_date: date,
      dayNumber: journeyDay(journey.start_date, date),
      entries: dayEntries,
      photoCount: dayEntries.reduce(
        (sum, e) => sum + (photosByEntry.get(e.id) ?? 0),
        0,
      ),
      distanceMeters,
      modes,
      isRestDay: modes.length > 0 && modes.every((m) => m === 'rest'),
    });
  }

  // Newest first — the pilgrim cares about today, not day one.
  days.reverse();
  return { days, totalMeters };
}

export async function getStats(journey: Journey): Promise<JourneyStats> {
  const db = await getDb();
  const { days, totalMeters } = await buildDaySummaries(journey);
  const today = istDate();
  const todayMeters =
    days.find((d) => d.local_date === today)?.distanceMeters ?? 0;

  const counts = await db.getFirstAsync<{ entries: number; photos: number }>(
    `SELECT
       (SELECT COUNT(*) FROM entries WHERE journey_id = ?) AS entries,
       (SELECT COUNT(*) FROM photos  WHERE journey_id = ?) AS photos;`,
    [journey.id, journey.id],
  );

  const estimatedMeters = (journey.estimated_km ?? 0) * 1000;
  return {
    totalMeters,
    todayMeters,
    entryCount: counts?.entries ?? 0,
    photoCount: counts?.photos ?? 0,
    dayNumber: journeyDay(journey.start_date, today),
    daysRecorded: days.length,
    progress:
      estimatedMeters > 0 ? Math.min(1, totalMeters / estimatedMeters) : null,
  };
}

/** Ordered pins for the map polyline, oldest first. */
export async function listRoutePins(journey: Journey): Promise<
  { lat: number; lng: number; entry: Entry }[]
> {
  const entries = await listEntries(journey.id);
  return entries
    .filter((e) => e.lat != null && e.lng != null)
    .map((e) => ({ lat: e.lat as number, lng: e.lng as number, entry: e }));
}
