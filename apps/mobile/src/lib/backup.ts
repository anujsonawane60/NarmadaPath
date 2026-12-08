import {
  listPhotosToBackup,
  markPhotoSent,
  markPhotoStatus,
} from '../db/repo';
import type { Photo } from '../db/types';
import { originalExists } from './media';
import {
  MAX_UPLOAD_BYTES,
  SEND_SPACING_MS,
  type SendOutcome,
  type TelegramConfig,
  sendDocument,
} from './telegram';

/**
 * Walks the pending-photo queue and pushes each file to Telegram.
 *
 * The queue is deliberately sequential. Uploads happen over whatever patchy
 * signal exists along the riverbank, and three parallel uploads on a weak 2G
 * link finish slower than one at a time while making rate limits far likelier.
 */

export type BackupProgress = {
  /** Photos examined so far in this run. */
  processed: number;
  total: number;
  sent: number;
  failed: number;
  skipped: number;
};

export type BackupSummary = BackupProgress & { stoppedEarly: boolean };

/** Guards against a manual "Send now" overlapping an automatic run. */
let running = false;

export function isBackupRunning(): boolean {
  return running;
}

/**
 * After this many consecutive transient failures we stop the run. Continuing
 * would burn battery retrying a dead connection for every queued photo.
 */
const TRANSIENT_FAILURE_LIMIT = 3;

export async function runBackup(
  config: TelegramConfig,
  options: {
    batchSize?: number;
    onProgress?: (progress: BackupProgress) => void;
    signal?: { cancelled: boolean };
  } = {},
): Promise<BackupSummary> {
  if (running) {
    return { processed: 0, total: 0, sent: 0, failed: 0, skipped: 0, stoppedEarly: true };
  }
  running = true;

  const queue = await listPhotosToBackup(options.batchSize ?? 25);
  const progress: BackupProgress = {
    processed: 0,
    total: queue.length,
    sent: 0,
    failed: 0,
    skipped: 0,
  };
  let consecutiveTransient = 0;
  let stoppedEarly = false;

  try {
    for (let index = 0; index < queue.length; index++) {
      if (options.signal?.cancelled) {
        stoppedEarly = true;
        break;
      }

      const photo = queue[index];
      const outcome = await backupOne(config, photo);

      progress.processed++;
      if (outcome.ok) {
        progress.sent++;
        consecutiveTransient = 0;
      } else if (outcome.kind === 'transient') {
        progress.failed++;
        consecutiveTransient++;
      } else {
        // Permanent and too_big are counted as skipped, not failed: no amount
        // of retrying changes them, so they must not look like pending work.
        progress.skipped++;
        consecutiveTransient = 0;
      }
      options.onProgress?.({ ...progress });

      if (consecutiveTransient >= TRANSIENT_FAILURE_LIMIT) {
        stoppedEarly = true;
        break;
      }

      const isLast = index === queue.length - 1;
      if (!isLast && outcome.ok) await delay(SEND_SPACING_MS);
    }
  } finally {
    running = false;
  }

  return { ...progress, stoppedEarly };
}

async function backupOne(
  config: TelegramConfig,
  photo: Photo,
): Promise<SendOutcome> {
  if (!originalExists(photo)) {
    // The original is gone from the phone. Metadata and thumbnail survive, and
    // the UI tells the truth about it rather than showing a silent failure.
    await markPhotoStatus(photo.id, 'missing', 'Original file not on device');
    return { ok: false, kind: 'permanent', message: 'missing' };
  }

  if (photo.size_bytes != null && photo.size_bytes > MAX_UPLOAD_BYTES) {
    await markPhotoStatus(photo.id, 'too_big', 'Larger than 50 MB');
    return { ok: false, kind: 'too_big', message: 'too large' };
  }

  const outcome = await sendDocument(config, photo.source_uri, {
    caption: buildCaption(photo),
    mimeType: photo.mime,
  });

  if (outcome.ok) {
    await markPhotoSent(photo.id, outcome.fileId, outcome.messageId);
    return outcome;
  }

  await markPhotoStatus(
    photo.id,
    outcome.kind === 'too_big' ? 'too_big' : 'failed',
    outcome.message,
  );
  return outcome;
}

/**
 * The caption is the only searchable text Telegram will hold, so it carries
 * enough to identify the photo if the phone is ever lost entirely.
 */
function buildCaption(photo: Photo): string {
  const parts: string[] = ['नर्मदा पथ'];
  if (photo.captured_at) parts.push(photo.captured_at.slice(0, 10));
  if (photo.file_name) parts.push(photo.file_name);
  if (photo.lat != null && photo.lng != null) {
    parts.push(`${photo.lat.toFixed(5)}, ${photo.lng.toFixed(5)}`);
  }
  return parts.join(' · ');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
