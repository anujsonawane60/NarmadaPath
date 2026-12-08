export type TravelMode = 'walk' | 'vehicle' | 'boat' | 'rest';
export const TRAVEL_MODES: TravelMode[] = ['walk', 'vehicle', 'boat', 'rest'];

export type LocationSource = 'gps' | 'manual' | 'none';

/**
 * `pending` — saved on the phone, not backed up (also the resting state when
 *   Telegram is not configured at all).
 * `sent` — confirmed stored by Telegram; `tg_file_id` is set.
 * `failed` — attempted and rejected; retried later with backoff.
 * `too_big` — over the Bot API limit; will never be retried, stays on phone.
 * `missing` — the original file is gone from the phone; only metadata remains.
 */
export type BackupStatus = 'pending' | 'sent' | 'failed' | 'too_big' | 'missing';

export type Journey = {
  id: string;
  name: string;
  /** `YYYY-MM-DD` in IST. */
  start_date: string;
  start_lat: number | null;
  start_lng: number | null;
  start_place: string | null;
  estimated_km: number | null;
  status: 'active' | 'completed';
  created_at: string;
};

export type Entry = {
  id: string;
  journey_id: string;
  /** `YYYY-MM-DD` in IST — the day this entry is filed under. */
  local_date: string;
  /** ISO-8601 UTC instant the pin was taken. */
  captured_at: string;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  location_source: LocationSource;
  place_name: string | null;
  mode: TravelMode;
  note: string | null;
  halt_place: string | null;
  created_at: string;
  updated_at: string;
};

export type Photo = {
  id: string;
  entry_id: string;
  journey_id: string;
  /** URI of the original in the phone's storage. Never copied or modified. */
  source_uri: string;
  /** Small local copy so the gallery still renders if the original moves. */
  thumb_uri: string | null;
  file_name: string | null;
  size_bytes: number | null;
  mime: string | null;
  sha256: string | null;
  width: number | null;
  height: number | null;
  captured_at: string | null;
  lat: number | null;
  lng: number | null;
  caption: string | null;
  backup_status: BackupStatus;
  tg_file_id: string | null;
  tg_message_id: number | null;
  attempts: number;
  last_error: string | null;
  created_at: string;
};

/** An entry joined with its photos, as the detail and gallery screens need it. */
export type EntryWithPhotos = Entry & { photos: Photo[] };

/** One calendar day of the journey, with distance attributed to it. */
export type DaySummary = {
  local_date: string;
  dayNumber: number;
  entries: Entry[];
  photoCount: number;
  /** Straight-line metres between consecutive pins. A lower bound. */
  distanceMeters: number;
  /** Set of modes used that day, for the chips on the day card. */
  modes: TravelMode[];
  isRestDay: boolean;
};

export type JourneyStats = {
  totalMeters: number;
  todayMeters: number;
  entryCount: number;
  photoCount: number;
  dayNumber: number;
  daysRecorded: number;
  /** 0–1, or null when no estimate was configured. */
  progress: number | null;
};

export type PhotoCounts = Record<BackupStatus, number> & { total: number };
