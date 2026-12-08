import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { buildDaySummaries, getStats, photoCounts } from '@/db/repo';
import type { DaySummary, JourneyStats, PhotoCounts } from '@/db/types';
import { useAutoBackup } from '@/hooks/useAutoBackup';
import { toKm } from '@/lib/geo';
import { warmUpLocation } from '@/lib/location';
import { friendlyDate, istDate } from '@/lib/time';
import { useApp } from '@/state/AppProvider';
import { isConfigured } from '@/lib/telegram';
import { space } from '@/theme';
import { BackupBanner } from '@/ui/BackupBanner';
import { Button } from '@/ui/Button';
import { DayCard } from '@/ui/DayCard';
import { ProgressBar, StatTile } from '@/ui/StatTile';
import { Screen } from '@/ui/Screen';
import { AppText, Card, EmptyState, Row, SectionTitle } from '@/ui/primitives';

const EMPTY_COUNTS: PhotoCounts = {
  pending: 0,
  sent: 0,
  failed: 0,
  too_big: 0,
  missing: 0,
  total: 0,
};

export default function HomeScreen() {
  const router = useRouter();
  const { t, lang, journey, telegram, dataVersion, invalidate } = useApp();

  const [stats, setStats] = useState<JourneyStats | null>(null);
  const [days, setDays] = useState<DaySummary[]>([]);
  const [counts, setCounts] = useState<PhotoCounts>(EMPTY_COUNTS);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!journey) return;
    const [nextStats, summaries, nextCounts] = await Promise.all([
      getStats(journey),
      buildDaySummaries(journey),
      photoCounts(journey.id),
    ]);
    setStats(nextStats);
    setDays(summaries.days);
    setCounts(nextCounts);
    setLoaded(true);
  }, [journey]);

  // Refetch on every focus rather than caching: the data is small, local, and
  // always correct this way. `dataVersion` covers same-screen mutations.
  useFocusEffect(
    useCallback(() => {
      void load();
      // Ask the GPS to start acquiring now, so "pin location" on the next screen
      // resolves in a second instead of twenty.
      void warmUpLocation();
    }, [load, dataVersion]),
  );

  const { busy } = useAutoBackup({
    config: telegram,
    pendingCount: counts.pending + counts.failed,
    enabled: loaded && isConfigured(telegram),
    onFinished: invalidate,
  });

  if (!journey) return <Redirect href="/setup" />;

  const today = istDate();
  const todayEntries = days.find((day) => day.local_date === today)?.entries.length ?? 0;

  return (
    <Screen
      title={journey.name}
      subtitle={`${t('homeDay')} ${stats?.dayNumber ?? 1} · ${friendlyDate(today, lang)}`}
    >
      <BackupBanner
        counts={counts}
        configured={isConfigured(telegram)}
        busy={busy}
        onPress={() => router.push('/(tabs)/settings')}
        t={t}
      />

      <Row gap={space.sm} align="stretch">
        <StatTile
          value={toKm(stats?.todayMeters ?? 0)}
          unit={t('km')}
          label={t('homeTodayDistance')}
          icon="footsteps"
          tone="primary"
        />
        <StatTile
          value={toKm(stats?.totalMeters ?? 0)}
          unit={t('km')}
          label={t('homeTotalDistance')}
          icon="trail-sign"
          tone="river"
        />
        <StatTile
          value={String(stats?.entryCount ?? 0)}
          label={t('homeEntries')}
          icon="bookmark"
          tone="neutral"
        />
      </Row>

      {stats?.progress != null ? (
        <Card>
          <Row style={{ justifyContent: 'space-between', marginBottom: space.sm }}>
            <AppText variant="label" tone="soft">
              {t('homeProgress')}
            </AppText>
            <AppText variant="label" tone="primary">
              {Math.round(stats.progress * 100)}%
            </AppText>
          </Row>
          <ProgressBar value={stats.progress} />
          <AppText variant="caption" tone="faint" style={{ marginTop: space.sm }}>
            {t('homeProgressNote')}
          </AppText>
        </Card>
      ) : null}

      {/* The primary action. Deliberately the largest thing on the screen. */}
      <Button
        label={todayEntries > 0 ? t('homeAddAnother') : t('homeNewEntry')}
        onPress={() => router.push('/entry/new')}
        icon="add-circle"
      />

      {todayEntries === 0 && loaded ? (
        <Card tone="primary">
          <AppText variant="bodyStrong" tone="primary">
            {t('homeNoEntryToday')}
          </AppText>
          <AppText variant="caption" tone="soft" style={{ marginTop: space.xs }}>
            {t('homeNoEntryHint')}
          </AppText>
        </Card>
      ) : null}

      <View>
        <SectionTitle>{t('homeRecent')}</SectionTitle>

        {days.length === 0 ? (
          loaded ? (
            <EmptyState
              icon="footsteps-outline"
              title={t('homeNoEntries')}
              body={t('homeNoEntryHint')}
            />
          ) : null
        ) : (
          <View style={styles.dayList}>
            {days.map((day) => (
              <DayCard
                key={day.local_date}
                day={day}
                lang={lang}
                t={t}
                onPress={() => {
                  const first = day.entries[0];
                  if (first) router.push(`/entry/${first.id}`);
                }}
              />
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dayList: {
    gap: space.sm,
  },
});
