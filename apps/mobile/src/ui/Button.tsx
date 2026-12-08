import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, shadow, space, touch } from '../theme';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';
type Size = 'large' | 'medium';

const VARIANT: Record<
  Variant,
  { bg: string; bgPressed: string; fg: string; border: string }
> = {
  primary: {
    bg: colors.primary,
    bgPressed: colors.primaryPressed,
    fg: colors.white,
    border: 'transparent',
  },
  secondary: {
    bg: colors.surface,
    bgPressed: colors.surfaceAlt,
    fg: colors.primary,
    border: colors.borderStrong,
  },
  quiet: {
    bg: 'transparent',
    bgPressed: colors.surfaceAlt,
    fg: colors.inkSoft,
    border: 'transparent',
  },
  danger: {
    bg: colors.surface,
    bgPressed: colors.dangerWash,
    fg: colors.danger,
    border: '#F0C6C1',
  },
};

/**
 * The app's only button.
 *
 * `large` is 72dp tall — well above the 48dp Android minimum — because the
 * primary user is elderly, often walking, and may be wearing glasses in glare.
 * Haptic feedback on press confirms the tap without needing to read the screen.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'large',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const tone = VARIANT[variant];
  const isBlocked = disabled || loading;

  const handlePress = () => {
    if (isBlocked) return;
    // Fire-and-forget: a device without a vibrator must not break the button.
    Haptics.impactAsync(
      variant === 'primary'
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light,
    ).catch(() => undefined);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isBlocked}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        size === 'large' ? styles.large : styles.medium,
        {
          backgroundColor: pressed ? tone.bgPressed : tone.bg,
          borderColor: tone.border,
        },
        fullWidth && { alignSelf: 'stretch' },
        variant === 'primary' && !isBlocked && shadow.card,
        isBlocked && styles.blocked,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={tone.fg} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Ionicons name={icon} size={size === 'large' ? 26 : 20} color={tone.fg} />
          ) : null}
          <Text
            numberOfLines={1}
            style={[
              size === 'large' ? styles.labelLarge : styles.labelMedium,
              { color: tone.fg },
            ]}
          >
            {label}
          </Text>
          {iconRight ? (
            <Ionicons
              name={iconRight}
              size={size === 'large' ? 26 : 20}
              color={tone.fg}
            />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  large: {
    minHeight: touch.primary,
  },
  medium: {
    minHeight: touch.min,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  labelLarge: {
    fontSize: 21,
    lineHeight: 29,
    fontWeight: '700',
  },
  labelMedium: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
  },
  blocked: {
    opacity: 0.45,
  },
});
