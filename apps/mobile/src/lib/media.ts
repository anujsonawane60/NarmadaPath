import { Directory, File, Paths } from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { insertPhoto, setPhotoThumb } from '../db/repo';
import type { Photo } from '../db/types';

/**
 * Photo handling follows one rule from the owner: **do not duplicate originals.**
 * The gallery file the pilgrim already captured stays exactly where it is; we
 * record its path and metadata only.
 *
 * The one exception is a ~40 KB thumbnail per photo, written into app storage.
 * Without it the app's own gallery would break the moment Android evicts a
 * cached picker URI, and the pilgrim would see empty grey squares for memories
 * they believe are saved. A thumbnail is the cheapest honest guarantee that the
 * app can always show what was recorded.
 */

const THUMB_DIR_NAME = 'thumbs';
const THUMB_WIDTH = 480;
const THUMB_QUALITY = 0.6;

function thumbDirectory(): Directory {
  const dir = new Directory(Paths.document, THUMB_DIR_NAME);
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

export type PickedPhoto = {
  uri: string;
  fileName: string | null;
  fileSize: number | null;
  mimeType: string | null;
  width: number | null;
  height: number | null;
  capturedAt: string | null;
};

/** `granted` is false when the user declined; the caller shows the explainer. */
export async function requestGalleryPermission(): Promise<boolean> {
  const result = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return result.granted;
}

/** Opens the system gallery for multi-select. Returns [] if cancelled. */
export async function pickPhotos(limit = 20): Promise<PickedPhoto[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: limit,
    // quality 1 and no editing: we are cataloguing originals, not producing
    // new images. The picker must not re-encode.
    quality: 1,
    exif: true,
  });

  if (result.canceled) return [];

  return result.assets.map((asset) => ({
    uri: asset.uri,
    fileName: asset.fileName ?? null,
    fileSize: asset.fileSize ?? null,
    mimeType: asset.mimeType ?? null,
    width: asset.width ?? null,
    height: asset.height ?? null,
    capturedAt: readCaptureTime(asset),
  }));
}

/**
 * EXIF is iOS-only in expo-image-picker, so on Android we fall back to the
 * file's modification time. That is usually the capture time for camera photos
 * but can be the copy time for shared images — hence `location_source`-style
 * honesty elsewhere in the UI rather than presenting this as exact.
 */
function readCaptureTime(asset: ImagePicker.ImagePickerAsset): string | null {
  const exifDate =
    (asset.exif?.DateTimeOriginal as string | undefined) ??
    (asset.exif?.DateTimeDigitized as string | undefined);

  if (exifDate) {
    // EXIF format is "YYYY:MM:DD HH:MM:SS".
    const normalised = exifDate.replace(
      /^(\d{4}):(\d{2}):(\d{2})/,
      '$1-$2-$3',
    );
    const parsed = new Date(normalised.replace(' ', 'T'));
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }

  try {
    const modified = new File(asset.uri).lastModified;
    if (modified) return new Date(modified).toISOString();
  } catch {
    // Unreadable metadata is not worth failing the attach over.
  }
  return null;
}

/** Writes a small JPEG preview into app storage. Returns its URI, or null. */
export async function createThumbnail(
  sourceUri: string,
  photoId: string,
): Promise<string | null> {
  try {
    const resized = await ImageManipulator.manipulateAsync(
      sourceUri,
      [{ resize: { width: THUMB_WIDTH } }],
      { compress: THUMB_QUALITY, format: ImageManipulator.SaveFormat.JPEG },
    );

    const target = new File(thumbDirectory(), `${photoId}.jpg`);
    if (target.exists) target.delete();
    // The manipulator writes into the cache directory, which Android may clear.
    // Moving (not copying) gets it into durable storage without a second copy.
    await new File(resized.uri).move(target);
    return target.uri;
  } catch {
    return null;
  }
}

/** SHA-256 of the original, so a re-picked duplicate can be recognised later. */
async function hashFile(uri: string): Promise<string | null> {
  try {
    const file = new File(uri);
    if (!file.exists) return null;
    return await file.digest('SHA-256');
  } catch {
    return null;
  }
}

/**
 * Attaches picked photos to an entry. Metadata is written first and the
 * thumbnail generated after, so a thumbnail failure can never cost the record.
 * Returns the rows actually inserted — re-picks of the same file are skipped.
 */
export async function attachPhotos(
  entryId: string,
  journeyId: string,
  picked: PickedPhoto[],
): Promise<Photo[]> {
  const inserted: Photo[] = [];

  for (const item of picked) {
    const sizeBytes = item.fileSize ?? safeSize(item.uri);
    const photo = await insertPhoto({
      entry_id: entryId,
      journey_id: journeyId,
      source_uri: item.uri,
      file_name: item.fileName,
      size_bytes: sizeBytes,
      mime: item.mimeType,
      sha256: await hashFile(item.uri),
      width: item.width,
      height: item.height,
      captured_at: item.capturedAt,
    });

    if (!photo) continue; // Already attached to this entry.

    const thumbUri = await createThumbnail(item.uri, photo.id);
    if (thumbUri) {
      await setPhotoThumb(photo.id, thumbUri);
      photo.thumb_uri = thumbUri;
    }
    inserted.push(photo);
  }

  return inserted;
}

function safeSize(uri: string): number | null {
  try {
    const file = new File(uri);
    return file.exists ? file.size : null;
  } catch {
    return null;
  }
}

/** True when the original is still readable on this phone. */
export function originalExists(photo: Photo): boolean {
  try {
    return new File(photo.source_uri).exists;
  } catch {
    return false;
  }
}

/** Best available image to display: original if present, else the thumbnail. */
export function displayUri(photo: Photo): string | null {
  if (originalExists(photo)) return photo.source_uri;
  return photo.thumb_uri ?? null;
}

/** Removes the thumbnail we created. Never touches the pilgrim's original. */
export function deleteThumbnail(photo: Photo): void {
  if (!photo.thumb_uri) return;
  try {
    const file = new File(photo.thumb_uri);
    if (file.exists) file.delete();
  } catch {
    // Leaving a stray 40 KB file behind is preferable to crashing a delete.
  }
}

export function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
