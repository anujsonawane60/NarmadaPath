import { File, UploadType } from 'expo-file-system';

/**
 * Minimal Telegram Bot API client, used purely as off-device photo storage.
 *
 * Design notes, all of which matter for a pilgrimage archive:
 *
 * 1. We call `sendDocument`, never `sendPhoto`. `sendPhoto` re-encodes the image
 *    server-side and strips EXIF — the original capture time and camera data
 *    would be lost. `sendDocument` stores the file byte-for-byte.
 * 2. The bot token lives on the device, by the owner's explicit decision. Anyone
 *    who extracts it can read the backup group, so the group must be private and
 *    the token must never be committed to the repo.
 * 3. Telegram is a *backup*, not the source of truth. The phone's SQLite database
 *    and the original gallery files remain authoritative.
 */

const API_BASE = 'https://api.telegram.org';

/** Bot API upload ceiling for documents. Larger files are never retried. */
export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

/**
 * Telegram allows roughly 20 messages per minute to one group. 3.5s between
 * uploads keeps us comfortably under that without needing 429 handling for the
 * common case.
 */
export const SEND_SPACING_MS = 3500;

export type TelegramConfig = { botToken: string; chatId: string };

export type SendOutcome =
  | { ok: true; fileId: string; messageId: number }
  | { ok: false; kind: 'permanent' | 'transient' | 'too_big'; message: string };

export function isConfigured(
  config: Partial<TelegramConfig> | null,
): config is TelegramConfig {
  return Boolean(config?.botToken?.trim() && config?.chatId?.trim());
}

type TelegramEnvelope<T> = { ok: boolean; result?: T; description?: string; error_code?: number };

async function callApi<T>(
  config: TelegramConfig,
  method: string,
  body?: Record<string, unknown>,
): Promise<TelegramEnvelope<T>> {
  const response = await fetch(`${API_BASE}/bot${config.botToken}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  });
  return (await response.json()) as TelegramEnvelope<T>;
}

/** Verifies the token and that the bot can post to the configured group. */
export async function testConnection(
  config: TelegramConfig,
): Promise<{ ok: true; chatTitle: string } | { ok: false; message: string }> {
  try {
    const me = await callApi<{ username: string }>(config, 'getMe');
    if (!me.ok) {
      return { ok: false, message: me.description ?? 'Invalid bot token' };
    }
    const chat = await callApi<{ title?: string; username?: string; id: number }>(
      config,
      'getChat',
      { chat_id: config.chatId },
    );
    if (!chat.ok) {
      return {
        ok: false,
        message:
          chat.description ??
          'Cannot reach that group. Add the bot to the group and use the correct ID.',
      };
    }
    return {
      ok: true,
      chatTitle: chat.result?.title ?? chat.result?.username ?? config.chatId,
    };
  } catch (error) {
    return { ok: false, message: describeError(error) };
  }
}

type SendDocumentResult = {
  message_id: number;
  document?: { file_id: string };
  video?: { file_id: string };
  audio?: { file_id: string };
};

/**
 * Uploads one file as a document. Streams from disk natively, so a large photo
 * never has to be held in JS memory as base64.
 */
export async function sendDocument(
  config: TelegramConfig,
  localUri: string,
  options: { caption?: string; mimeType?: string | null } = {},
): Promise<SendOutcome> {
  let file: File;
  try {
    file = new File(localUri);
  } catch (error) {
    return { ok: false, kind: 'permanent', message: describeError(error) };
  }

  if (!file.exists) {
    return { ok: false, kind: 'permanent', message: 'File no longer on device' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      kind: 'too_big',
      message: `${Math.round(file.size / 1024 / 1024)} MB exceeds the 50 MB limit`,
    };
  }

  try {
    const result = await file.upload(
      `${API_BASE}/bot${config.botToken}/sendDocument`,
      {
        httpMethod: 'POST',
        uploadType: UploadType.MULTIPART,
        fieldName: 'document',
        mimeType: options.mimeType ?? 'application/octet-stream',
        parameters: {
          chat_id: config.chatId,
          // `disable_content_type_detection` stops Telegram from converting the
          // upload into a compressed photo, which would defeat point 1 above.
          disable_content_type_detection: 'true',
          ...(options.caption ? { caption: options.caption.slice(0, 1024) } : {}),
        },
      },
    );

    const envelope = parseJson<TelegramEnvelope<SendDocumentResult>>(result.body);

    if (result.status === 429) {
      return { ok: false, kind: 'transient', message: 'Rate limited by Telegram' };
    }
    if (result.status >= 500) {
      return { ok: false, kind: 'transient', message: `Telegram error ${result.status}` };
    }
    if (!envelope?.ok || !envelope.result) {
      const description = envelope?.description ?? `HTTP ${result.status}`;
      // 400-class responses mean the request itself is wrong (bad chat id,
      // bot removed from group) — retrying unchanged cannot help.
      return {
        ok: false,
        kind: result.status >= 400 && result.status < 500 ? 'permanent' : 'transient',
        message: description,
      };
    }

    const fileId =
      envelope.result.document?.file_id ??
      envelope.result.video?.file_id ??
      envelope.result.audio?.file_id;

    if (!fileId) {
      return { ok: false, kind: 'permanent', message: 'Telegram returned no file id' };
    }
    return { ok: true, fileId, messageId: envelope.result.message_id };
  } catch (error) {
    // Network failures land here — always worth another attempt later.
    return { ok: false, kind: 'transient', message: describeError(error) };
  }
}

/** Posts a plain text note to the group — used for the daily summary message. */
export async function sendMessage(
  config: TelegramConfig,
  text: string,
): Promise<boolean> {
  try {
    const envelope = await callApi<{ message_id: number }>(config, 'sendMessage', {
      chat_id: config.chatId,
      text,
      disable_web_page_preview: true,
    });
    return envelope.ok;
  } catch {
    return false;
  }
}

function parseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}
