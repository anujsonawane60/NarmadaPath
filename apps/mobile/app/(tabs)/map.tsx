import { Ionicons } from '@expo/vector-icons';
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { buildDaySummaries, listRoutePins } from '@/db/repo';
import type { Entry } from '@/db/types';
import { chainDistanceMeters, toKm, type LatLng } from '@/lib/geo';
import { friendlyDate, istTime } from '@/lib/time';
import { useApp } from '@/state/AppProvider';
import { colors, radius, space } from '@/theme';
import { MapErrorBoundary } from '@/ui/MapErrorBoundary';
import { RouteMap, isMapAvailable } from '@/ui/RouteMap';
import { Screen } from '@/ui/Screen';
import { StatTile } from '@/ui/StatTile';
import { AppText, Card, EmptyState, Row } from '@/ui/primitives';

export default function MapScreen() {
  const router = useRouter();
  const { t, lang, journey, tileUrl, dataVersion } = useApp();

  const [pins, setPins] = useState<{ lat: number; lng: number; entry: Entry }[]>([]);
  const [totalMeters, setTotalMeters] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!journey) return;
    const [routePins, summaries] = await Promise.all([
      listRoutePins(journey),
      buildDaySummaries(journey),
    ]);
    setPins(routePins);
    setTotalMeters(summaries.totalMeters);
    setLoaded(true);
  }, [journey]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load, dataVersion]),
  );

  if (!journey) return <Redirect href="/setup" />;

  const points: LatLng[] = pins.map((pin) => ({ lat: pin.lat, lng: pin.lng }));
  const straightLine = chainDistanceMeters(points);

  const fallbackList = (
    <Card>
      <Row gap={space.sm}>
        <Ionicons name="list" size={20} color={colors.inkSoft} />
        <AppText variant="caption" tone="soft" style={styles.flex}>
          {t('mapUnavailable')}
        </AppText>
      </Row>
    </Card>
  );

  return (
    <Screen title={t('mapTitle')} scroll>
      <Row gap={space.sm} align="stretch">
        <StatTile
          value={String(pins.length)}
          label={t('mapPoints')}
          icon="location"
          tone="river"
        />
        <StatTile
          value={toKm(totalMeters)}
          unit={t('km')}
          label={t('homeTotalDistance')}
          icon="trail-sign"
          tone="primary"
        />
      </Row>

      {pins.length === 0 ? (
        loaded ? (
          <EmptyState icon="map-outline" title={t('mapEmpty')} body={t('homeNoEntryHint')} />
        ) : null
      ) : (
        <>
          <View style={styles.mapFrame}>
            {isMapAvailable() ? (
              <MapErrorBoundary fallback={fallbackList}>
                <RouteMap points={points} tileUrl={tileUrl} />
              </MapErrorBoundary>
            ) : (
              fallbackList
            )}
          </View>

          <AppText variant="caption" tone="faint">
            {t('mapOfflineNote')}
          </AppText>

          {/* The list is always present, not just as a fallback: it is faster to
              scan than a map and works with no signal at all. */}
          <View style={styles.list}>
            {[...pins].reverse().map((pin) => (
              <Pressable
                key={pin.entry.id}
                onPress={() => router.push(`/entry/${pin.entry.id}`)}
                style={({ pressed }) => [styles.listRow, pressed && styles.listRowPressed]}
              >
                <View style={styles.dot} />
                <View style={styles.flex}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {pin.entry.place_name ?? friendlyDate(pin.entry.local_date, lang)}
                  </AppText>
                  <AppText variant="caption" tone="faint" numberOfLines={1}>
                    {friendlyDate(pin.entry.local_date, lang)} · {istTime(pin.entry.captured_at)}
                  </AppText>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.inkFaint} />
              </Pressable>
            ))}
          </View>

          {straightLine > 0 ? (
            <AppText variant="caption" tone="faint">
              {t('entryFromPrev')}: {toKm(straightLine)} {t('km')} · {t('homeProgressNote')}
            </AppText>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapFrame: {
    height: 380,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  flex: {
    flex: 1,
  },
  list: {
    gap: space.xs,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: space.md,
  },
  listRowPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.river,
  },
});
