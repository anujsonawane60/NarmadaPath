import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';

import { colors, radius, space, touch, type } from '../theme';
import { AppText } from './primitives';

/**
 * Labelled text input. The label sits above the field rather than floating
 * inside it — a floating label disappears once typing starts, which is exactly
 * when a user who reads slowly still needs it.
 */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  hint,
  multiline = false,
  keyboardType,
  secure = false,
  optional = false,
  optionalLabel,
  autoCapitalize = 'sentences',
  error,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  secure?: boolean;
  optional?: boolean;
  optionalLabel?: string;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string | null;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <AppText variant="label" tone="soft">
          {label}
        </AppText>
        {optional && optionalLabel ? (
          <AppText variant="caption" tone="faint">
            {optionalLabel}
          </AppText>
        ) : null}
      </View>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkFaint}
        multiline={multiline}
        keyboardType={keyboardType}
        secureTextEntry={secure}
        autoCapitalize={autoCapitalize}
        autoCorrect={!secure}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
        ]}
      />

      {error ? (
        <AppText variant="caption" tone="danger" style={styles.helper}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="faint" style={styles.helper}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: space.lg,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  input: {
    minHeight: touch.min,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    fontSize: type.body.fontSize,
    lineHeight: type.body.lineHeight,
    color: colors.ink,
  },
  inputMultiline: {
    minHeight: 132,
    paddingTop: space.md,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  inputError: {
    borderColor: colors.danger,
  },
  helper: {
    marginTop: space.xs,
  },
});
