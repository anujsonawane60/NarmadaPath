import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { colors, radius, shadow, space, type } from '../theme';

/* ------------------------------------------------------------------ text --- */

type TextVariant = keyof typeof type;
type Tone = 'ink' | 'soft' | 'faint' | 'primary' | 'river' | 'success' | 'warn' | 'danger' | 'white';

const TONE_COLOR: Record<Tone, string> = {
  ink: colors.ink,
  soft: colors.inkSoft,
  faint: colors.inkFaint,
  primary: colors.primary,
  river: colors.river,
  success: colors.success,
  warn: colors.warn,
  danger: colors.danger,
  white: colors.white,
};

export function AppText({
  children,
  variant = 'body',
  tone = 'ink',
  center,
  style,
  numberOfLines,
}: {
  children: ReactNode;
  variant?: TextVariant;
  tone?: Tone;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        type[variant],
        { color: TONE_COLOR[tone] },
        center && { textAlign: 'center' },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ------------------------------------------------------------------ card --- */

export function Card({
  children,
  style,
  tone = 'surface',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: 'surface' | 'primary' | 'river' | 'warn' | 'danger';
}) {
  const toneStyle: Record<string, ViewStyle> = {
    surface: { backgroundColor: colors.surface, borderColor: colors.border },
    primary: { backgroundColor: colors.primaryWash, borderColor: '#F2D5BF' },
    river: { backgroundColor: colors.riverWash, borderColor: '#C3DFE3' },
    warn: { backgroundColor: colors.warnWash, borderColor: '#EBD7A8' },
    danger: { backgroundColor: colors.dangerWash, borderColor: '#F0C6C1' },
  };
  return (
    <View style={[styles.card, toneStyle[tone], shadow.card, style]}>{children}</View>
  );
}

/* --------------------------------------------------------------- section --- */

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <View style={styles.sectionRow}>
      <AppText variant="heading">{children}</AppText>
      {action}
    </View>
  );
}

export function Row({
  children,
  style,
  gap = space.sm,
  align = 'center',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  gap?: number;
  align?: ViewStyle['alignItems'];
}) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: align, gap }, style]}>
      {children}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

/* ------------------------------------------------------------------ chip --- */

export type ChipTone = 'neutral' | 'primary' | 'river' | 'success' | 'warn' | 'danger';

const CHIP_TONE: Record<ChipTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.surfaceAlt, fg: colors.inkSoft },
  primary: { bg: colors.primaryWash, fg: colors.primary },
  river: { bg: colors.riverWash, fg: colors.river },
  success: { bg: colors.successWash, fg: colors.success },
  warn: { bg: colors.warnWash, fg: colors.warn },
  danger: { bg: colors.dangerWash, fg: colors.danger },
};

export function Chip({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: ChipTone;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { bg, fg } = CHIP_TONE[tone];
  return (
    <View style={[styles.chip, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={15} color={fg} /> : null}
      <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
    </View>
  );
}

/* ----------------------------------------------------------------- empty --- */

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.primary} />
      </View>
      <AppText variant="bodyStrong" center>
        {title}
      </AppText>
      {body ? (
        <AppText variant="caption" tone="faint" center style={{ marginTop: space.xs }}>
          {body}
        </AppText>
      ) : null}
      {action ? <View style={{ marginTop: space.lg }}>{action}</View> : null}
    </View>
  );
}

/* --------------------------------------------------------------- styles ---- */

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: space.lg,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: space.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: space.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  chipText: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: space.xxl,
    paddingHorizontal: space.lg,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryWash,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
  },
});
