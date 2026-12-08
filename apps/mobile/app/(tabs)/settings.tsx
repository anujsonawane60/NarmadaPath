import { Ionicons } from '@expo/vector-icons';
import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { photoCounts, updateJourney } from '@/db/repo';
import type { PhotoCounts } from '@/db/types';
import { LANGUAGES, LANG_LABEL } from '@/i18n';
import { runBackup } from '@/lib/backup';
import { exportDatabase, exportJson, exportPreview } from '@/lib/export';
import { formatBytes } from '@/lib/media';
import { isConfigured, testConnection } from '@/lib/telegram';
import { DEFAULT_TILE_URL, useApp } from '@/state/AppProvider';
import { colors, space } from '@/theme';
import { Button } from '@/ui/Button';
import { Field } from '@/ui/Field';
import { Screen } from '@/ui/Screen';
import { AppText, Card, Chip, Divider, Row, SectionTitle } from '@/ui/primitives';

const EMPTY_COUNTS: PhotoCounts = {
  pending: 0,
  sent: 0,
  failed: 0,
  too_big: 0,
  missing: 0,
  total: 0,
};

export default function SettingsScreen() {
  const {
    t,
    lang,
    setLang,
    journey,
    reloadJourney,
    telegram,
    saveTelegram,
    tileUrl,
    saveTileUrl,
    dataVersion,
    invalidate,
  } = useApp();

  const [botToken, setBotToken] = useState(telegram.botToken);
  const [chatId, setChatId] = useState(telegram.chatId);
  const [tiles, setTiles] = useState(tileUrl);
  const [estimatedKm, setEstimatedKm] = useState(
    journey?.estimated_km != null ? String(journey.estimated_km) : '',
  );

  const [testing, setTesting] = useState(false);
  const [sending, setSending] = useState(false);
  const [exporting, setExporting] = useState<'db' | 'json' | null>(null);
  const [counts, setCounts] = useState<PhotoCounts>(EMPTY_COUNTS);
  const [preview, setPreview] = useState({ entries: 0, photos: 0, sizeBytes: null as number | null });

  const load = useCallback(async () => {
    if (!journey) return;
    setCounts(await photoCounts(journey.id));
    setPreview(await exportPreview());
  }, [journey]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load, dataVersion]),
  );

  if (!journey) return <Redirect href="/setup" />;

  const saveTelegramSettings = async () => {
    await saveTelegram({ botToken, chatId });
    Alert.alert(t('saved'));
  };

  const runTest = async () => {
    await saveTelegram({ botToken, chatId });
    if (!isConfigured({ botToken, chatId })) {
      Alert.alert(t('settingsTestFail'), t('syncNotSetup'));
      return;
    }

    setTesting(true);
    const result = await testConnection({ botToken: botToken.trim(), chatId: chatId.trim() });
    setTesting(false);

    Alert.alert(
      result.ok ? t('settingsTestOk') : t('settingsTestFail'),
      result.ok ? result.chatTitle : result.message,
    );
  };

  const sendNow = async () => {
    if (!isConfigured(telegram)) {
      Alert.alert(t('settingsTestFail'), t('syncNotSetup'));
      return;
    }
    setSending(true);
    const summary = await runBackup(telegram);
    setSending(false);
    invalidate();
    await load();

    Alert.alert(
      t('settingsTelegram'),
      [
        t('syncSentCount', { n: summary.sent }),
        summary.failed > 0 ? t('syncFailedCount', { n: summary.failed }) : null,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  };

  const doExport = async (kind: 'db' | 'json') => {
    setExporting(kind);
    try {
      await (kind === 'db' ? exportDatabase() : exportJson());
    } catch (error) {
      Alert.alert(t('errGeneric'), error instanceof Error ? error.message : undefined);
    } finally {
      setExporting(null);
    }
  };

  const saveEstimate = async () => {
    const parsed = Number.parseFloat(estimatedKm.replace(',', '.'));
    await updateJourney(journey.id, {
      estimated_km: Number.isFinite(parsed) && parsed > 0 ? parsed : null,
    });
    await reloadJourney();
    invalidate();
    Alert.alert(t('saved'));
  };

  return (
    <Screen title={t('settingsTitle')}>
      {/* — language — */}
      <View>
        <SectionTitle>{t('settingsLanguage')}</SectionTitle>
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

      {/* — journey — */}
      <View>
        <SectionTitle>{t('settingsJourney')}</SectionTitle>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <AppText variant="bodyStrong" numberOfLines={1} style={styles.flex}>
              {journey.name}
            </AppText>
            <Chip label={journey.start_date} tone="neutral" icon="calendar" />
          </Row>
          <Divider />
          <Field
            label={t('setupEstimated')}
            value={estimatedKm}
            onChangeText={setEstimatedKm}
            keyboardType="decimal-pad"
            placeholder="3300"
            hint={t('homeProgressNote')}
          />
          <Button label={t('save')} onPress={saveEstimate} size="medium" variant="secondary" />
        </Card>
      </View>

      {/* — telegram backup — */}
      <View>
        <SectionTitle>{t('settingsTelegram')}</SectionTitle>
        <Card>
          <AppText variant="caption" tone="soft">
            {t('settingsTelegramHelp')}
          </AppText>
          <Divider />

          <Field
            label={t('settingsBotToken')}
            value={botToken}
            onChangeText={setBotToken}
            placeholder="123456:ABC-DEF…"
            autoCapitalize="none"
            secure
            hint="@BotFather"
          />
          <Field
            label={t('settingsChatId')}
            value={chatId}
            onChangeText={setChatId}
            placeholder="-1001234567890"
            autoCapitalize="none"
            keyboardType="default"
          />

          <Row gap={space.sm}>
            <Button
              label={t('save')}
              onPress={saveTelegramSettings}
              size="medium"
              variant="secondary"
            />
            <Button
              label={testing ? t('settingsTesting') : t('settingsTest')}
              onPress={runTest}
              size="medium"
              loading={testing}
              icon="wifi"
            />
          </Row>

          {/* The security trade-off the owner chose, stated plainly rather than
              buried in a README they will not reread. */}
          <Row gap={space.sm} style={{ marginTop: space.md }}>
            <Ionicons name="warning-outline" size={18} color={colors.warn} />
            <AppText variant="caption" tone="warn" style={styles.flex}>
              {lang === 'en'
                ? 'The bot token is stored on this phone. Keep the Telegram group private.'
                : lang === 'hi'
                  ? 'बॉट टोकन इस फ़ोन में रखा है। टेलीग्राम ग्रुप निजी रखें।'
                  : 'बॉट टोकन या फोनमध्ये साठवलेले आहे. टेलिग्राम ग्रुप खाजगी ठेवा.'}
            </AppText>
          </Row>
        </Card>
      </View>

      {/* — photo status — */}
      <View>
        <SectionTitle>{t('settingsPhotoStatus')}</SectionTitle>
        <Card>
          <Row gap={space.xs} style={styles.wrap}>
            <Chip label={`${t('photoPending')}: ${counts.pending}`} tone="neutral" icon="time" />
            <Chip label={`${t('photoSent')}: ${counts.sent}`} tone="success" icon="cloud-done" />
            {counts.failed > 0 ? (
              <Chip label={`${t('photoFailed')}: ${counts.failed}`} tone="warn" icon="refresh" />
            ) : null}
            {counts.too_big > 0 ? (
              <Chip label={`${t('photoTooBig')}: ${counts.too_big}`} tone="warn" icon="alert-circle" />
            ) : null}
            {counts.missing > 0 ? (
              <Chip
                label={`${t('galleryMissing')}: ${counts.missing}`}
                tone="danger"
                icon="help-circle"
              />
            ) : null}
          </Row>
          <Button
            label={sending ? t('settingsSending') : t('settingsSendNow')}
            onPress={sendNow}
            loading={sending}
            icon="cloud-upload"
            size="medium"
            style={{ marginTop: space.md }}
          />
        </Card>
      </View>

      {/* — export — */}
      <View>
        <SectionTitle>{t('settingsExport')}</SectionTitle>
        <Card>
          <AppText variant="caption" tone="soft">
            {t('settingsExportHelp')}
          </AppText>
          <Row gap={space.xs} style={[styles.wrap, { marginTop: space.sm }]}>
            <Chip label={`${t('homeEntries')}: ${preview.entries}`} tone="river" />
            <Chip label={`${t('entryPhotos')}: ${preview.photos}`} tone="river" />
            <Chip label={formatBytes(preview.sizeBytes)} tone="neutral" />
          </Row>
          <Divider />
          <Row gap={space.sm}>
            <Button
              label={t('settingsExportDb')}
              onPress={() => doExport('db')}
              size="medium"
              variant="secondary"
              icon="download"
              loading={exporting === 'db'}
            />
            <Button
              label={t('settingsExportJson')}
              onPress={() => doExport('json')}
              size="medium"
              variant="secondary"
              icon="document-text"
              loading={exporting === 'json'}
            />
          </Row>
        </Card>
      </View>

      {/* — map tiles — */}
      <View>
        <SectionTitle>{t('settingsTileUrl')}</SectionTitle>
        <Card>
          <Field
            label={t('settingsTileUrl')}
            value={tiles}
            onChangeText={setTiles}
            autoCapitalize="none"
            placeholder={DEFAULT_TILE_URL}
            hint="{z}/{x}/{y}"
          />
          <Row gap={space.sm}>
            <Button
              label={t('save')}
              onPress={async () => {
                await saveTileUrl(tiles);
                Alert.alert(t('saved'));
              }}
              size="medium"
              variant="secondary"
            />
            <Button
              label={t('retry')}
              onPress={async () => {
                setTiles(DEFAULT_TILE_URL);
                await saveTileUrl(DEFAULT_TILE_URL);
              }}
              size="medium"
              variant="quiet"
            />
          </Row>
        </Card>
      </View>

      {/* — about — */}
      <View>
        <SectionTitle>{t('settingsAbout')}</SectionTitle>
        <Card>
          <AppText variant="caption" tone="soft">
            {t('settingsAboutText')}
          </AppText>
          <Divider />
          <Button
            label="OpenStreetMap"
            onPress={() => {
              void Linking.openURL('https://www.openstreetmap.org/copyright');
            }}
            variant="quiet"
            size="medium"
            iconRight="open-outline"
          />
        </Card>
      </View>

      <AppText variant="caption" tone="faint" center>
        नर्मदे हर 🙏
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  wrap: {
    flexWrap: 'wrap',
  },
});
