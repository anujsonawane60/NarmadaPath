import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TravelMode } from '../db/types';
import type { StringKey } from '../i18n';
import { colors, radius, space } from '../theme';

const MODES: {
  mode: TravelMode;
  icon: keyof typeof Ionicons.glyphMap;
  labelKey: StringKey;
}[] = [
  { mode: 'walk', icon: 'walk', labelKey: 'modeWalk' },
  { mode: 'vehicle', icon: 'car', labelKey: 'modeVehicle' },
  { mode: 'boat', icon: 'boat', labelKey: 'modeBoat' },
  { mode: 'rest', icon: 'bed', labelKey: 'modeRest' },
];

/**
 * Four tiles rather than a dropdown: all options are visible at once, each is a
 * large target, and the icons carry the meaning even if the label is misread.
 * `rest` is included here because a rest day is a real part of a parikrama, not
 * missing data — recording it explicitly is what lets the app distinguish
 * "walked nowhere today" from "forgot to open the app".
 */
export function ModeSelector({
  value,
  onChange,
  t,
}: {
  value: TravelMode;
  onChange: (mode: TravelMode) => void;
  t: (key: StringKey) => string;
}) {
  return (
    <View style={styles.row}>
      {MODES.map(({ mode, icon, labelKey }) => {
        const selected = value === mode;
        return (
          <Pressable
            key={mode}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onChange(mode);
            }}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={t(labelKey)}
            style={({ pressed }) => [
              styles.tile,
              selected && styles.tileSelected,
              pressed && !selected && styles.tilePressed,
            ]}
          >
            <Ionicons
              name={icon}
              size={28}
              color={selected ? colors.white : colors.inkSoft}
            />
            <Text
              numberOfLines={1}
              style={[styles.label, selected && styles.labelSelected]}
            >
              {t(labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  tile: {
    flex: 1,
    minHeight: 86,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  tileSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tilePressed: {
    backgroundColor: colors.surfaceAlt,
  },
  label: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  labelSelected: {
    color: colors.white,
  },
});
