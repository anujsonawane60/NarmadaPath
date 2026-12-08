import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import type { BackupStatus, Photo } from '../db/types';
import type { StringKey } from '../i18n';
import { displayUri } from '../lib/media';
import { colors, radius, space } from '../theme';
import { AppText } from './primitives';

/**
 * Status is shown as a small corner badge rather than text, so a grid stays
 * scannable. `pending` gets no badge at all: for this user, "saved on my phone"
 * is the normal, safe state and does not deserve a warning colour.
 */
const BADGE: Record<
  BackupStatus,
  { icon: keyof typeof Ionicons.glyphMap; color: string } | null
> = {
  pending: null,
  sent: { icon: 'cloud-done', color: colors.success },
  failed: { icon: 'refresh', color: colors.warn },
  too_big: { icon: 'alert-circle', color: colors.warn },
  missing: { icon: 'help-circle', color: colors.danger },
};

export function PhotoTile({
  photo,
  size,
  onPress,
  onRemove,
  t,
}: {
  photo: Photo;
  size: number;
  onPress?: () => void;
  onRemove?: () => void;
  t: (key: StringKey) => string;
}) {
  const uri = displayUri(photo);
  const badge = BADGE[photo.backup_status];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'imagebutton' : 'image'}
      accessibilityLabel={photo.file_name ?? t('entryPhotos')}
      style={({ pressed }) => [
        styles.tile,
        { width: size, height: size },
        pressed && onPress ? styles.pressed : null,
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={styles.image}
          contentFit="cover"
          // Thumbnails are tiny and local; a short transition avoids a flash of
          // empty grey while the grid scrolls.
          transition={120}
          cachePolicy="memory-disk"
        />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="image-outline" size={24} color={colors.inkFaint} />
          <AppText variant="caption" tone="faint" center numberOfLines={2}>
            {t('galleryMissing')}
          </AppText>
        </View>
      )}

      {badge ? (
        <View style={[styles.badge, { backgroundColor: badge.color }]}>
          <Ionicons name={badge.icon} size={13} color={colors.white} />
        </View>
      ) : null}

      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('delete')}
          style={styles.remove}
        >
          <Ionicons name="close" size={17} color={colors.white} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: space.xs,
  },
  badge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(30,24,16,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
