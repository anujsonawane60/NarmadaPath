import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Lang, StringKey } from '../i18n';
import { addDays, formatWeekday, friendlyDate, istDate } from '../lib/time';
import { colors, radius, space, touch } from '../theme';
import { AppText } from './primitives';

/**
 * Day-at-a-time date picker.
 *
 * A calendar modal would need another native dependency and a lot of small
 * targets. Two large arrows cover every case this app actually has: "today" and
 * "a few days ago, because I forgot to open the app". Future dates are blocked —
 * you cannot have walked tomorrow.
 */
export function DateStepper({
  value,
  onChange,
  lang,
  t,
  minDate,
}: {
  value: string;
  onChange: (date: string) => void;
  lang: Lang;
  t: (key: StringKey) => string;
  /** Usually the journey start date — entries cannot predate the journey. */
  minDate?: string;
}) {
  const today = istDate();
  const canGoBack = minDate ? value > minDate : true;
  const canGoForward = value < today;

  const step = (days: number) => {
    Haptics.selectionAsync().catch(() => undefined);
    onChange(addDays(value, days));
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => step(-1)}
        disabled={!canGoBack}
        accessibilityRole="button"
        accessibilityLabel="Previous day"
        style={({ pressed }) => [
          styles.arrow,
          pressed && styles.arrowPressed,
          !canGoBack && styles.disabled,
        ]}
      >
        <Ionicons name="chevron-back" size={26} color={colors.primary} />
      </Pressable>

      <View style={styles.label}>
        <AppText variant="bodyStrong" center numberOfLines={1}>
          {friendlyDate(value, lang)}
        </AppText>
        <AppText variant="caption" tone="faint" center numberOfLines={1}>
          {formatWeekday(value, lang)}
        </AppText>
      </View>

      <Pressable
        onPress={() => step(1)}
        disabled={!canGoForward}
        accessibilityRole="button"
        accessibilityLabel="Next day"
        style={({ pressed }) => [
          styles.arrow,
          pressed && styles.arrowPressed,
          !canGoForward && styles.disabled,
        ]}
      >
        <Ionicons name="chevron-forward" size={26} color={colors.primary} />
      </Pressable>

      {value !== today ? (
        <Pressable
          onPress={() => onChange(today)}
          accessibilityRole="button"
          accessibilityLabel={t('entryDate')}
          style={({ pressed }) => [styles.todayPill, pressed && styles.arrowPressed]}
        >
          <AppText variant="caption" tone="primary" style={styles.todayText}>
            {friendlyDate(today, lang)}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space.xs,
    minHeight: touch.min + 6,
    gap: space.xs,
  },
  arrow: {
    width: touch.min,
    height: touch.min,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowPressed: {
    backgroundColor: colors.primaryWash,
  },
  disabled: {
    opacity: 0.25,
  },
  label: {
    flex: 1,
  },
  todayPill: {
    paddingHorizontal: space.md,
    paddingVertical: 6,
    marginRight: space.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryWash,
  },
  todayText: {
    fontWeight: '700',
  },
});
