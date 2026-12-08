import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PhotoCounts } from '../db/types';
import type { StringKey } from '../i18n';
import { colors, radius, space } from '../theme';
import { AppText } from './primitives';

/**
 * A one-line, jargon-free statement of whether anything is waiting to leave the
 * phone.
 *
 * The tone is deliberately calm. Photos sitting on the phone are *not* an error
 * — they are exactly what the owner asked for. A red warning every time there is
 * no signal would train the pilgrim to ignore the banner entirely, so pending
 * work is neutral and only genuine failures are coloured.
 */
export function BackupBanner({
  counts,
  configured,
  busy,
  onPress,
  t,
}: {
  counts: PhotoCounts;
  configured: boolean;
  busy?: boolean;
  onPress?: () => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
}) {
  const waiting = counts.pending + counts.failed;

  const state = (() => {
    if (busy) {
      return { icon: 'cloud-upload' as const, tone: 'river' as const, text: t('settingsSending') };
    }
    if (!configured) {
      return { icon: 'phone-portrait' as const, tone: 'neutral' as const, text: t('syncNotSetup') };
    }
    if (counts.failed > 0 && counts.pending === 0) {
      return {
        icon: 'alert-circle' as const,
        tone: 'warn' as const,
        text: t('syncFailedCount', { n: counts.failed }),
      };
    }
    if (waiting > 0) {
      return {
        icon: 'time' as const,
        tone: 'neutral' as const,
        text: t('syncPending', { n: waiting }),
      };
    }
    if (counts.total > 0) {
      return { icon: 'shield-checkmark' as const, tone: 'success' as const, text: t('syncAllSafe') };
    }
    return { icon: 'shield-checkmark' as const, tone: 'success' as const, text: t('syncAllSafe') };
  })();

  const palette = {
    neutral: { bg: colors.surfaceAlt, fg: colors.inkSoft, border: colors.border },
    river: { bg: colors.riverWash, fg: colors.river, border: '#C3DFE3' },
    success: { bg: colors.successWash, fg: colors.success, border: '#C8E2D3' },
    warn: { bg: colors.warnWash, fg: colors.warn, border: '#EBD7A8' },
  }[state.tone];

  const interactive = Boolean(onPress) && !busy;

  return (
    <Pressable
      onPress={onPress}
      disabled={!interactive}
      accessibilityRole={interactive ? 'button' : 'text'}
      accessibilityLabel={state.text}
      style={({ pressed }) => [
        styles.banner,
        { backgroundColor: palette.bg, borderColor: palette.border },
        pressed && interactive ? { opacity: 0.8 } : null,
      ]}
    >
      <Ionicons name={state.icon} size={19} color={palette.fg} />
      <View style={styles.text}>
        <AppText variant="caption" style={{ color: palette.fg, fontWeight: '600' }}>
          {state.text}
        </AppText>
      </View>
      {interactive ? (
        <Ionicons name="chevron-forward" size={17} color={palette.fg} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: space.sm + 2,
    paddingHorizontal: space.lg,
  },
  text: {
    flex: 1,
  },
});
