import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

import { listAllPhotos, listEntries } from '@/db/repo';
import type { Entry, Photo } from '@/db/types';
import { friendlyDate } from '@/lib/time';
import { useApp } from '@/state/AppProvider';
import { space } from '@/theme';
import { PhotoTile } from '@/ui/PhotoTile';
import { Screen } from '@/ui/Screen';
import { AppText, EmptyState, SectionTitle } from '@/ui/primitives';

const GRID_GAP = space.sm;
const GRID_COLUMNS = 3;

export default function GalleryScreen() {
  const router = useRouter();
  const { t, lang, journey, dataVersion } = useApp();

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!journey) return;
    const [allPhotos, allEntries] = await Promise.all([
      listAllPhotos(journey.id),
      listEntries(journey.id),
    ]);
    setPhotos(allPhotos);
    setEntries(allEntries);
    setLoaded(true);
  }, [journey]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load, dataVersion]),
  );

  /** Photos grouped under the day of the entry they belong to, newest first. */
  const groups = useMemo(() => {
    const dateByEntry = new Map(entries.map((entry) => [entry.id, entry.local_date]));
    const byDate = new Map<string, Photo[]>();

    for (const photo of photos) {
      const date = dateByEntry.get(photo.entry_id);
      if (!date) continue;
      const list = byDate.get(date);
      if (list) list.push(photo);
      else byDate.set(date, [photo]);
    }

    return [...byDate.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([date, items]) => ({ date, items }));
  }, [photos, entries]);

  if (!journey) return <Redirect href="/setup" />;

  const tileSize =
    (Dimensions.get('window').width - space.lg * 2 - GRID_GAP * (GRID_COLUMNS - 1)) /
    GRID_COLUMNS;

  return (
    <Screen title={t('galleryTitle')} subtitle={`${photos.length}`}>
      {groups.length === 0 ? (
        loaded ? (
          <EmptyState
            icon="images-outline"
            title={t('galleryEmpty')}
            body={t('homeNoEntryHint')}
          />
        ) : null
      ) : (
        groups.map((group) => (
          <View key={group.date}>
            <SectionTitle
              action={
                <AppText variant="caption" tone="faint">
                  {group.items.length}
                </AppText>
              }
            >
              {friendlyDate(group.date, lang)}
            </SectionTitle>

            <View style={styles.grid}>
              {group.items.map((photo) => (
                <PhotoTile
                  key={photo.id}
                  photo={photo}
                  size={tileSize}
                  onPress={() => router.push(`/entry/${photo.entry_id}`)}
                  t={t}
                />
              ))}
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
});
