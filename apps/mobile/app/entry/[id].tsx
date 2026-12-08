import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, StyleSheet, View } from 'react-native';

import {
  deleteEntry,
  deletePhoto,
  getEntry,
  listEntriesForDate,
  updateEntry,
} from '@/db/repo';
import type { Entry, EntryWithPhotos, Photo, TravelMode } from '@/db/types';
import { formatLatLng } from '@/lib/geo';
import { capturePin } from '@/lib/location';
import {
  attachPhotos,
  deleteThumbnail,
  formatBytes,
  pickPhotos,
  requestGalleryPermission,
} from '@/lib/media';
import { friendlyDate, istTime, journeyDay } from '@/lib/time';
import { useApp } from '@/state/AppProvider';
import { colors, space } from '@/theme';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { ModeSelector } from '@/ui/ModeSelector';
import { PhotoTile } from '@/ui/PhotoTile';
import { Screen } from '@/ui/Screen';
import { AppText, Card, Chip, Divider, EmptyState, Row } from '@/ui/primitives';

const GRID_GAP = space.sm;
const GRID_COLUMNS = 3;

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, lang, journey, invalidate } = useApp();

  const [entry, setEntry] = useState<EntryWithPhotos | null>(null);
  const [siblings, setSiblings] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pinning, setPinning] = useState(false);

  // Editable copies, initialised once the row loads.
  const [placeName, setPlaceName] = useState('');
  const [mode, setMode] = useState<TravelMode>('walk');
  const [note, setNote] = useState('');
  const [halt, setHalt] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    const row = await getEntry(id);
    setEntry(row);
    if (row) {
      setPlaceName(row.place_name ?? '');
      setMode(row.mode);
      setNote(row.note ?? '');
      setHalt(row.halt_place ?? '');
      setSiblings(
        (await listEntriesForDate(row.journey_id, row.local_date)).filter(
          (item) => item.id !== row.id,
        ),
      );
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = useCallback(async () => {
    if (!entry || saving) return;
    setSaving(true);
    try {
      await updateEntry(entry.id, {
        place_name: placeName.trim() || null,
        mode,
        note: note.trim() || null,
        halt_place: halt.trim() || null,
      });
      setDirty(false);
      invalidate();
      await load();
    } catch (error) {
      Alert.alert(t('errGeneric'), error instanceof Error ? error.message : undefined);
    } finally {
      setSaving(false);
    }
  }, [entry, saving, placeName, mode, note, halt, invalidate, load, t]);

  const repin = useCallback(async () => {
    if (!entry) return;
    setPinning(true);
    const result = await capturePin();
    setPinning(false);

    if (!result.ok) {
      Alert.alert(t('permLocationTitle'), t('errLocation'));
      return;
    }
    await updateEntry(entry.id, {
      lat: result.pin.lat,
      lng: result.pin.lng,
      accuracy: result.pin.accuracy,
      location_source: 'gps',
    });
    invalidate();
    await load();
  }, [entry, invalidate, load, t]);

  const addPhotos = useCallback(async () => {
    if (!entry || !journey) return;
    if (!(await requestGalleryPermission())) {
      Alert.alert(t('permPhotosTitle'), t('permPhotosBody'));
      return;
    }
    const assets = await pickPhotos();
    if (assets.length === 0) return;

    await attachPhotos(entry.id, journey.id, assets);
    invalidate();
    await load();
  }, [entry, journey, invalidate, load, t]);

  const removePhoto = useCallback(
    (photo: Photo) => {
      Alert.alert(t('entryPhotos'), t('entryRemovePhoto'), [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            // Only our thumbnail is removed; the pilgrim's original stays in the
            // phone gallery exactly where it was.
            deleteThumbnail(photo);
            await deletePhoto(photo.id);
            invalidate();
            await load();
          },
        },
      ]);
    },
    [invalidate, load, t],
  );

  const removeEntry = useCallback(() => {
    if (!entry) return;
    Alert.alert(t('entryEdit'), t('entryDeleteConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          entry.photos.forEach(deleteThumbnail);
          await deleteEntry(entry.id);
          invalidate();
          router.replace('/(tabs)');
        },
      },
    ]);
  }, [entry, invalidate, router, t]);

  if (loading) {
    return <Screen title={t('loading')} onBack={() => router.back()}>{null}</Screen>;
  }

  if (!entry) {
    return (
      <Screen title={t('entryEdit')} onBack={() => router.back()}>
        <EmptyState icon="alert-circle-outline" title={t('errGeneric')} />
      </Screen>
    );
  }

  const tileSize =
    (Dimensions.get('window').width - space.lg * 2 - GRID_GAP * (GRID_COLUMNS - 1)) /
    GRID_COLUMNS;

  const dayNumber = journey ? journeyDay(journey.start_date, entry.local_date) : null;

  return (
    <Screen
      title={friendlyDate(entry.local_date, lang)}
      subtitle={
        dayNumber
          ? `${t('homeDay')} ${dayNumber} · ${istTime(entry.captured_at)}`
          : istTime(entry.captured_at)
      }
      onBack={() => router.back()}
      footer={
        dirty ? (
          <Button label={t('save')} onPress={save} icon="checkmark-circle" loading={saving} />
        ) : undefined
      }
    >
      {/* Location — read-only summary with a re-pin escape hatch. */}
      <Card tone={entry.lat != null ? 'river' : 'warn'}>
        <Row gap={space.md}>
          <Ionicons
            name={entry.lat != null ? 'location' : 'location-outline'}
            size={24}
            color={entry.lat != null ? colors.river : colors.warn}
          />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">
              {entry.lat != null ? t('entryPinned') : t('entryNoLocation')}
            </AppText>
            {entry.lat != null && entry.lng != null ? (
              <AppText variant="caption" tone="faint">
                {formatLatLng({ lat: entry.lat, lng: entry.lng })}
                {entry.accuracy != null ? ` · ±${Math.round(entry.accuracy)} m` : ''}
              </AppText>
            ) : null}
          </View>
        </Row>
        <Button
          label={entry.lat != null ? t('entryRepin') : t('entryPin')}
          onPress={repin}
          variant="secondary"
          size="medium"
          icon="locate"
          loading={pinning}
          style={{ marginTop: space.md }}
        />
      </Card>

      <Field
        label={t('entryPlaceName')}
        value={placeName}
        onChangeText={(value) => {
          setPlaceName(value);
          setDirty(true);
        }}
        placeholder={t('entryPlaceHint')}
      />

      <View>
        <AppText variant="label" tone="soft" style={styles.label}>
          {t('entryMode')}
        </AppText>
        <ModeSelector
          value={mode}
          onChange={(next) => {
            setMode(next);
            setDirty(true);
          }}
          t={t}
        />
      </View>

      {/* Photos — changes here are written immediately, no save needed. */}
      <View>
        <Row style={{ justifyContent: 'space-between', marginBottom: space.sm }}>
          <AppText variant="label" tone="soft">
            {t('entryPhotos')}
          </AppText>
          <AppText variant="caption" tone="faint">
            {entry.photos.length}
          </AppText>
        </Row>

        {entry.photos.length > 0 ? (
          <View style={styles.grid}>
            {entry.photos.map((photo) => (
              <PhotoTile
                key={photo.id}
                photo={photo}
                size={tileSize}
                onRemove={() => removePhoto(photo)}
                t={t}
              />
            ))}
          </View>
        ) : null}

        <Button
          label={t('entryAddPhotos')}
          onPress={addPhotos}
          variant="secondary"
          icon="images"
          style={{ marginTop: entry.photos.length > 0 ? space.md : 0 }}
        />
      </View>

      <Field
        label={t('entryNote')}
        value={note}
        onChangeText={(value) => {
          setNote(value);
          setDirty(true);
        }}
        placeholder={t('entryNoteHint')}
        multiline
      />

      <Field
        label={t('entryHalt')}
        value={halt}
        onChangeText={(value) => {
          setHalt(value);
          setDirty(true);
        }}
        placeholder={t('entryHaltHint')}
      />

      {siblings.length > 0 ? (
        <Card>
          <AppText variant="label" tone="soft">
            {friendlyDate(entry.local_date, lang)} · {siblings.length + 1}
          </AppText>
          <Divider />
          <View style={{ gap: space.sm }}>
            {siblings.map((sibling) => (
              <Button
                key={sibling.id}
                label={`${istTime(sibling.captured_at)} · ${sibling.place_name ?? t('entryLocation')}`}
                onPress={() => router.replace(`/entry/${sibling.id}`)}
                variant="quiet"
                size="medium"
                iconRight="chevron-forward"
              />
            ))}
          </View>
        </Card>
      ) : null}

      {/* Diagnostics, kept last and quiet: useful when a photo goes missing. */}
      {entry.photos.length > 0 ? (
        <Card>
          <AppText variant="label" tone="soft">
            {t('settingsPhotoStatus')}
          </AppText>
          <Divider />
          <View style={{ gap: space.sm }}>
            {entry.photos.map((photo) => (
              <Row key={photo.id} style={{ justifyContent: 'space-between' }}>
                <AppText variant="caption" tone="faint" numberOfLines={1} style={styles.flex}>
                  {photo.file_name ?? photo.id.slice(-8)} · {formatBytes(photo.size_bytes)}
                </AppText>
                <Chip
                  label={
                    photo.backup_status === 'sent'
                      ? t('photoSent')
                      : photo.backup_status === 'failed'
                        ? t('photoFailed')
                        : photo.backup_status === 'too_big'
                          ? t('photoTooBig')
                          : photo.backup_status === 'missing'
                            ? t('galleryMissing')
                            : t('photoLocal')
                  }
                  tone={
                    photo.backup_status === 'sent'
                      ? 'success'
                      : photo.backup_status === 'missing'
                        ? 'danger'
                        : photo.backup_status === 'pending'
                          ? 'neutral'
                          : 'warn'
                  }
                />
              </Row>
            ))}
          </View>
        </Card>
      ) : null}

      <Button
        label={t('delete')}
        onPress={removeEntry}
        variant="danger"
        size="medium"
        icon="trash"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: space.sm,
  },
  flex: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
});
