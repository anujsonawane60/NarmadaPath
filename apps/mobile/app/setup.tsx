import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { createJourney } from '@/db/repo';
import { capturePin } from '@/lib/location';
import { formatLatLng } from '@/lib/geo';
import { istDate } from '@/lib/time';
import { useApp } from '@/state/AppProvider';
import { colors, space } from '@/theme';
import { Button } from '@/ui/Button';
import { DateStepper } from '@/ui/DateStepper';
import { Field } from '@/ui/Field';
import { Screen } from '@/ui/Screen';
import { AppText, Card, Row } from '@/ui/primitives';
import { LANGUAGES, LANG_LABEL } from '@/i18n';

/**
 * First run. Everything here has a sensible default, so the whole screen can be
 * completed with a single tap on "प्रवास सुरू करा" if the pilgrim is starting at
 * Omkareshwar today — which is the expected case.
 */
export default function SetupScreen() {
  const router = useRouter();
  const { t, lang, setLang, reloadJourney } = useApp();

  const [name, setName] = useState(t('setupJourneyNameDefault'));
  const [startDate, setStartDate] = useState(istDate());
  const [startPlace, setStartPlace] = useState('ओंकारेश्वर');
  const [estimatedKm, setEstimatedKm] = useState('');
  const [pin, setPin] = useState<{ lat: number; lng: number } | null>(null);
  const [pinning, setPinning] = useState(false);
  const [saving, setSaving] = useState(false);

  const pinStart = async () => {
    setPinning(true);
    const result = await capturePin();
    setPinning(false);

    if (!result.ok) {
      Alert.alert(t('permLocationTitle'), t('errLocation'));
      return;
    }
    setPin({ lat: result.pin.lat, lng: result.pin.lng });
  };

  const begin = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const parsedKm = Number.parseFloat(estimatedKm.replace(',', '.'));
      await createJourney({
        name: name.trim() || t('setupJourneyNameDefault'),
        start_date: startDate,
        start_lat: pin?.lat ?? null,
        start_lng: pin?.lng ?? null,
        start_place: startPlace.trim() || null,
        estimated_km: Number.isFinite(parsedKm) && parsedKm > 0 ? parsedKm : null,
      });
      await reloadJourney();
      router.replace('/(tabs)');
    } catch (error) {
      setSaving(false);
      Alert.alert(t('errGeneric'), error instanceof Error ? error.message : undefined);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <AppText variant="display" tone="primary" center>
          {t('setupTitle')}
        </AppText>
        <AppText variant="body" tone="soft" center>
          {t('setupSubtitle')}
        </AppText>
      </View>

      {/* Language first: everything below should already be in the right script. */}
      <View>
        <AppText variant="label" tone="soft" style={styles.label}>
          {t('settingsLanguage')}
        </AppText>
        <Row gap={space.sm}>
          {LANGUAGES.map((code) => (
            <Button
              key={code}
              label={LANG_LABEL[code]}
              size="medium"
              variant={lang === code ? 'primary' : 'secondary'}
              onPress={() => setLang(code)}
            />
          ))}
        </Row>
      </View>

      <Field
        label={t('setupJourneyName')}
        value={name}
        onChangeText={setName}
        placeholder={t('setupJourneyNameDefault')}
      />

      <View>
        <AppText variant="label" tone="soft" style={styles.label}>
          {t('setupStartDate')}
        </AppText>
        <DateStepper value={startDate} onChange={setStartDate} lang={lang} t={t} />
      </View>

      <Field
        label={t('setupStartPlace')}
        value={startPlace}
        onChangeText={setStartPlace}
        placeholder={t('entryPlaceHint')}
      />

      <Card tone={pin ? 'river' : 'surface'}>
        <Row gap={space.md}>
          <Ionicons
            name={pin ? 'checkmark-circle' : 'location-outline'}
            size={26}
            color={pin ? colors.river : colors.inkFaint}
          />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">
              {pin ? t('entryPinned') : t('entryPin')}
            </AppText>
            <AppText variant="caption" tone="faint">
              {pin ? formatLatLng(pin) : t('optional')}
            </AppText>
          </View>
        </Row>
        <Button
          label={pin ? t('entryRepin') : t('entryPin')}
          onPress={pinStart}
          variant="secondary"
          size="medium"
          icon="locate"
          loading={pinning}
          style={{ marginTop: space.md }}
        />
      </Card>

      <Field
        label={t('setupEstimated')}
        value={estimatedKm}
        onChangeText={setEstimatedKm}
        keyboardType="decimal-pad"
        placeholder="3300"
        optional
        optionalLabel={t('optional')}
        hint={t('homeProgressNote')}
      />

      <Button
        label={t('setupStart')}
        onPress={begin}
        icon="footsteps"
        loading={saving}
        style={{ marginTop: space.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.lg,
  },
  label: {
    marginBottom: space.sm,
  },
  flex: {
    flex: 1,
  },
});
