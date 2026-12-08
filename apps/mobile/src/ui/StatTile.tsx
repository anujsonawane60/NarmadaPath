import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { colors, radius, space } from '../theme';
import { AppText } from './primitives';

/**
 * A single number the pilgrim cares about. The value uses tabular figures so
 * that a row of tiles does not jitter when today's distance ticks over.
 */
export function StatTile({
  value,
  unit,
  label,
  icon,
  tone = 'river',
}: {
  value: string;
  unit?: string;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tone?: 'river' | 'primary' | 'neutral';
}) {
  const palette = {
    river: { bg: colors.riverWash, fg: colors.river, border: '#C3DFE3' },
    primary: { bg: colors.primaryWash, fg: colors.primary, border: '#F2D5BF' },
    neutral: { bg: colors.surface, fg: colors.inkSoft, border: colors.border },
  }[tone];

  return (
    <View
      style={[styles.tile, { backgroundColor: palette.bg, borderColor: palette.border }]}
    >
      {icon ? (
        <Ionicons name={icon} size={19} color={palette.fg} style={styles.icon} />
      ) : null}

      <View style={styles.valueRow}>
        <AppText variant="stat" style={[styles.value, { color: palette.fg }]}>
          {value}
        </AppText>
        {unit ? (
          <AppText variant="label" style={[styles.unit, { color: palette.fg }]}>
            {unit}
          </AppText>
        ) : null}
      </View>

      <AppText variant="caption" tone="soft" numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}

/** Thin progress bar for the estimated-completion readout. */
export function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minWidth: 100,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    gap: 2,
  },
  icon: {
    marginBottom: space.xs,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  /** Tabular figures stop a row of tiles jittering as values change. */
  value: {
    fontVariant: ['tabular-nums'],
  },
  unit: {
    fontSize: 15,
    lineHeight: 22,
  },
  track: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
});
