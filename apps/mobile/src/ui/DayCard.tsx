import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { DaySummary, TravelMode } from '../db/types';
import type { Lang, StringKey } from '../i18n';
import { toKm } from '../lib/geo';
import { formatWeekday, friendlyDate } from '../lib/time';
import { colors, radius, shadow, space } from '../theme';
import { AppText, Chip, Row } from './primitives';

const MODE_META: Record<
  TravelMode,
  { icon: keyof typeof Ionicons.glyphMap; labelKey: StringKey }
> = {
  walk: { icon: 'walk', labelKey: 'modeWalk' },
  vehicle: { icon: 'car', labelKey: 'modeVehicle' },
  boat: { icon: 'boat', labelKey: 'modeBoat' },
  rest: { icon: 'bed', labelKey: 'modeRest' },
};

/**
 * One day in the journey list. The day number is the anchor — a pilgrim thinks
 * in "which day of the parikrama is this", and the calendar date second.
 */
export function DayCard({
  day,
  lang,
  t,
  onPress,
}: {
  day: DaySummary;
  lang: Lang;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  onPress: () => void;
}) {
  const firstPlace =
    day.entries.find((entry) => entry.place_name)?.place_name ?? null;
  const haltPlace = day.entries.find((entry) => entry.halt_place)?.halt_place ?? null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t('homeDay')} ${day.dayNumber}`}
      style={({ pressed }) => [styles.card, shadow.card, pressed && styles.pressed]}
    >
      <View style={styles.dayBadge}>
        <AppText variant="caption" tone="primary" style={styles.badgeLabel}>
          {t('homeDay')}
        </AppText>
        <AppText variant="heading" tone="primary">
          {day.dayNumber}
        </AppText>
      </View>

      <View style={styles.body}>
        <Row style={{ justifyContent: 'space-between' }}>
          <AppText variant="bodyStrong" numberOfLines={1} style={styles.flexText}>
            {friendlyDate(day.local_date, lang)}
          </AppText>
          {day.distanceMeters > 0 ? (
            <AppText variant="bodyStrong" tone="river">
              {toKm(day.distanceMeters)} {t('km')}
            </AppText>
          ) : null}
        </Row>

        <AppText variant="caption" tone="faint" numberOfLines={1}>
          {formatWeekday(day.local_date, lang)}
          {firstPlace ? ` · ${firstPlace}` : ''}
        </AppText>

        <Row gap={space.xs} style={styles.chipRow}>
          {day.modes.map((mode) => (
            <Chip
              key={mode}
              label={t(MODE_META[mode].labelKey)}
              icon={MODE_META[mode].icon}
              tone={mode === 'rest' ? 'neutral' : 'river'}
            />
          ))}
          {day.photoCount > 0 ? (
            <Chip label={String(day.photoCount)} icon="images" tone="primary" />
          ) : null}
        </Row>

        {haltPlace ? (
          <Row gap={space.xs} style={{ marginTop: space.xs }}>
            <Ionicons name="moon" size={14} color={colors.inkFaint} />
            <AppText variant="caption" tone="faint" numberOfLines={1} style={styles.flexText}>
              {haltPlace}
            </AppText>
          </Row>
        ) : null}
      </View>

      <Ionicons name="chevron-forward" size={22} color={colors.inkFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: space.md,
  },
  pressed: {
    backgroundColor: colors.surfaceAlt,
  },
  dayBadge: {
    width: 62,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryWash,
    alignItems: 'center',
  },
  badgeLabel: {
    fontSize: 11,
    lineHeight: 15,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  flexText: {
    flex: 1,
  },
  chipRow: {
    flexWrap: 'wrap',
    marginTop: space.xs,
  },
});
