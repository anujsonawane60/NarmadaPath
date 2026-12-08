import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { insertEntry } from '@/db/repo';
import type { TravelMode } from '@/db/types';
import { accuracyQuality, formatLatLng } from '@/lib/geo';
import { capturePin, type Pin } from '@/lib/location';
import {
  attachPhotos,
  pickPhotos,
  requestGalleryPermission,
  type PickedPhoto,
} from '@/lib/media';
import { istDate } from '@/lib/time';
import { useApp } from '@/state/AppProvider';
import { colors, radius, space } from '@/theme';
import { Button } from '@/ui/Button';
import { DateStepper } from '@/ui/DateStepper';
import { Field } from '@/ui/Field';
import { ModeSelector } from '@/ui/ModeSelector';
import { Screen } from '@/ui/Screen';
import { AppText, Card, Chip, Row } from '@/ui/primitives';

/**
 * The daily entry. This is the screen that has to work when the pilgrim is
 * tired, so it is ordered by what matters most: date, where, how, then the
 * optional memories. Nothing below the pin is required.
 */
export default function NewEntryScreen() {
  const router = useRouter();
  const { t, lang, journey, invalidate } = useApp();

  const [localDate, setLocalDate] = useState(istDate());
  const [pin, setPin] = useState<Pin | null>(null);
  const [pinning, setPinning] = useState(false);
  const [placeName, setPlaceName] = useState('');
  const [mode, setMode] = useState<TravelMode>('walk');
  const [note, setNote] = useState('');
  const [halt, setHalt] = useState('');
  const [picked, setPicked] = useState<PickedPhoto[]>([]);
  const [saving, setSaving] = useState(false);

  const handlePin = useCallback(async () => {
    setPinning(true);
    const result = await capturePin();
    setPinning(false);

    if (result.ok) {
      setPin(result.pin);
      return;
    }

    const message =
      result.reason === 'denied'
        ? t('permLocationBody')
        : result.reason === 'services-off'
          ? t('errLocation')
          : t('errLocation');
    Alert.alert(t('permLocationTitle'), message);
  }, [t]);

  const handleAddPhotos = useCallback(async () => {
    if (!(await requestGalleryPermission())) {
      Alert.alert(t('permPhotosTitle'), t('permPhotosBody'));
      return;
    }
    const assets = await pickPhotos();
    if (assets.length === 0) return;

    // De-duplicate within the picker session too, so tapping "add" twice and
    // choosing the same image does not stage it twice.
    setPicked((current) => {
      const seen = new Set(current.map((item) => item.uri));
      return [...current, ...assets.filter((asset) => !seen.has(asset.uri))];
    });
  }, [t]);

  const save = useCallback(async () => {
    if (!journey || saving) return;
    setSaving(true);

    try {
      const entry = await insertEntry({
        journey_id: journey.id,
        local_date: localDate,
        captured_at: pin?.capturedAt,
        lat: pin?.lat ?? null,
        lng: pin?.lng ?? null,
        accuracy: pin?.accuracy ?? null,
        location_source: pin ? 'gps' : 'none',
        place_name: placeName.trim() || null,
        mode,
        note: note.trim() || null,
        halt_place: halt.trim() || null,
      });

      // Photos are attached after the entry exists. If this throws, the entry —
      // the irreplaceable part — is already safely on disk.
      if (picked.length > 0) {
        await attachPhotos(entry.id, journey.id, picked);
      }

      invalidate();
      router.replace(`/entry/${entry.id}`);
    } catch (error) {
      setSaving(false);
      Alert.alert(t('errGeneric'), error instanceof Error ? error.message : undefined);
    }
  }, [
    journey,
    saving,
    localDate,
    pin,
    placeName,
    mode,
    note,
    halt,
    picked,
    invalidate,
    router,
    t,
  ]);

  const confirmDiscard = useCallback(() => {
    const dirty =
      pin != null ||
      placeName.trim() !== '' ||
      note.trim() !== '' ||
      halt.trim() !== '' ||
      picked.length > 0;

    if (!dirty) {
      router.back();
      return;
    }
    Alert.alert(t('entryNew'), t('entryDeleteConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('delete'), style: 'destructive', onPress: () => router.back() },
    ]);
  }, [pin, placeName, note, halt, picked, router, t]);

  const quality = accuracyQuality(pin?.accuracy ?? null);

  return (
    <Screen
      title={t('entryNew')}
      onBack={confirmDiscard}
      footer={
        <Button
          label={t('save')}
          onPress={save}
          icon="checkmark-circle"
          loading={saving}
        />
      }
    >
      <View>
        <AppText variant="label" tone="soft" style={styles.label}>
          {t('entryDate')}
        </AppText>
        <DateStepper
          value={localDate}
          onChange={setLocalDate}
          lang={lang}
          t={t}
          minDate={journey?.start_date}
        />
      </View>

      {/* Location: the one thing worth a full card of its own. */}
      <Card tone={pin ? 'river' : 'surface'}>
        <Row gap={space.md}>
          <View style={[styles.pinIcon, pin ? styles.pinIconSet : null]}>
            <Ionicons
              name={pin ? 'location' : 'location-outline'}
              size={26}
              color={pin ? colors.white : colors.inkFaint}
            />
          </View>
          <View style={styles.flex}>
            <AppText variant="bodyStrong">
              {pin ? t('entryPinned') : t('entryNoLocation')}
            </AppText>
            {pin ? (
              <AppText variant="caption" tone="faint">
                {formatLatLng(pin)}
              </AppText>
            ) : null}
          </View>
        </Row>

        {pin ? (
          <Row gap={space.xs} style={{ marginTop: space.md }}>
            <Chip
              label={`${t('entryAccuracy')}: ±${Math.round(pin.accuracy ?? 0)} m`}
              tone={quality === 'good' ? 'success' : quality === 'fair' ? 'warn' : 'danger'}
              icon={quality === 'good' ? 'checkmark-circle' : 'alert-circle'}
            />
          </Row>
        ) : null}

        {pin && quality === 'poor' ? (
          <AppText variant="caption" tone="warn" style={{ marginTop: space.sm }}>
            {t('entryAccuracyPoor')}
          </AppText>
        ) : null}

        <Button
          label={pin ? t('entryRepin') : t('entryPin')}
          onPress={handlePin}
          variant={pin ? 'secondary' : 'primary'}
          icon="locate"
          loading={pinning}
          style={{ marginTop: space.md }}
        />
      </Card>

      <Field
        label={t('entryPlaceName')}
        value={placeName}
        onChangeText={setPlaceName}
        placeholder={t('entryPlaceHint')}
        optional
        optionalLabel={t('optional')}
      />

      <View>
        <AppText variant="label" tone="soft" style={styles.label}>
          {t('entryMode')}
        </AppText>
        <ModeSelector value={mode} onChange={setMode} t={t} />
      </View>

      {/* Photos: staged here, written to the database only on save. */}
      <View>
        <Row style={{ justifyContent: 'space-between', marginBottom: space.sm }}>
          <AppText variant="label" tone="soft">
            {t('entryPhotos')}
          </AppText>
          {picked.length > 0 ? (
            <AppText variant="caption" tone="primary">
              {picked.length} {t('entryPhotoCount')}
            </AppText>
          ) : null}
        </Row>

        <Button
          label={t('entryAddPhotos')}
          onPress={handleAddPhotos}
          variant="secondary"
          icon="images"
        />

        {picked.length > 0 ? (
          <Card style={{ marginTop: space.sm }}>
            <Row gap={space.sm}>
              <Ionicons name="phone-portrait" size={20} color={colors.river} />
              <AppText variant="caption" tone="soft" style={styles.flex}>
                {t('settingsTelegramHelp')}
              </AppText>
            </Row>
          </Card>
        ) : null}
      </View>

      <Field
        label={t('entryNote')}
        value={note}
        onChangeText={setNote}
        placeholder={t('entryNoteHint')}
        multiline
        optional
        optionalLabel={t('optional')}
      />

      <Field
        label={t('entryHalt')}
        value={halt}
        onChangeText={setHalt}
        placeholder={t('entryHaltHint')}
        optional
        optionalLabel={t('optional')}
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
  pinIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinIconSet: {
    backgroundColor: colors.river,
  },
});
