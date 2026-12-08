import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, space, touch } from '../theme';
import { AppText } from './primitives';

/**
 * Page chrome. Every screen uses this so padding, scroll behaviour and the
 * keyboard inset stay identical throughout — a consistent frame is most of what
 * makes an app feel calm to someone who is not confident with phones.
 */
export function Screen({
  children,
  title,
  subtitle,
  onBack,
  headerRight,
  scroll = true,
  footer,
  contentStyle,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  headerRight?: ReactNode;
  scroll?: boolean;
  /** Pinned above the bottom inset — used for the primary save action. */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();

  const header = title ? (
    <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={12}
          style={({ pressed }) => [
            styles.backButton,
            pressed && { backgroundColor: colors.surfaceAlt },
          ]}
        >
          <Ionicons name="chevron-back" size={28} color={colors.ink} />
        </Pressable>
      ) : null}

      <View style={styles.headerText}>
        <AppText variant="title" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="faint" numberOfLines={1}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {headerRight ? <View style={styles.headerRight}>{headerRight}</View> : null}
    </View>
  ) : null;

  const padding = {
    paddingTop: title ? space.md : insets.top + space.lg,
    paddingBottom: footer ? space.lg : insets.bottom + space.xxl,
  };

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, padding, contentStyle]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.content, padding, contentStyle]}>
      {children}
    </View>
  );

  return (
    <View style={styles.root}>
      {header}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {body}
        {footer ? (
          <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
            {footer}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: space.lg,
    gap: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    backgroundColor: colors.bg,
  },
  backButton: {
    width: touch.min - 8,
    height: touch.min - 8,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -space.sm,
  },
  headerText: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
