import * as React from "react";
import {
  Pressable,
  StyleSheet,
  Switch as RNSwitch,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { Check } from "lucide-react-native";
import { useKkdsTheme, withAlpha, type KkdsTheme } from "../theme/theme";
import { Icon } from "./icon";
import { Text, textStyle } from "./text";

// ─── Input / Textarea ─────────────────────────────────────────────────────────

export interface InputProps extends TextInputProps {
  /** Draws the destructive border. Pair it with a visible message (see `TextField`). */
  invalid?: boolean;
}

function inputStyle(
  theme: KkdsTheme,
  focused: boolean,
  invalid: boolean,
  disabled: boolean,
) {
  return {
    ...textStyle(theme, "base"),
    color: theme.colors.foreground,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: theme.tokens.radius.md,
    borderColor: invalid
      ? theme.colors.destructiveText
      : focused
        ? theme.colors.ring
        : theme.colors.input,
    backgroundColor: withAlpha(theme.colors.input, 0.08),
    opacity: disabled ? 0.5 : 1,
  } as const;
}

/**
 * Input
 *
 * A single-line `TextInput` with the KKDS border, focus ring color and type
 * size (16, so iOS doesn't zoom web views). Name it with `aria-label`, or
 * use `TextField` for a visible label.
 */
export const Input = React.forwardRef<
  React.ComponentRef<typeof TextInput>,
  InputProps
>(function Input(
  { invalid = false, editable = true, style, onFocus, onBlur, ...props },
  ref,
) {
  const theme = useKkdsTheme();
  const [focused, setFocused] = React.useState(false);
  return (
    <TextInput
      ref={ref}
      editable={editable}
      aria-disabled={!editable || undefined}
      placeholderTextColor={theme.colors.mutedForeground}
      selectionColor={theme.colors.primary}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[inputStyle(theme, focused, invalid, !editable), style]}
      {...props}
    />
  );
});

/** Textarea: a multi-line Input that grows from 88pt. */
export const Textarea = React.forwardRef<
  React.ComponentRef<typeof TextInput>,
  InputProps
>(function Textarea({ style, ...props }, ref) {
  return (
    <Input
      ref={ref}
      multiline
      textAlignVertical="top"
      style={[styles.textarea, style]}
      {...props}
    />
  );
});

// ─── Field ────────────────────────────────────────────────────────────────────

export interface FieldProps {
  label: string;
  /** Helper text under the label. */
  description?: string;
  /** Validation message. Shown in the destructive text color and announced. */
  error?: string | null;
  /** Shown after the label: "(optional)". */
  optional?: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Field
 *
 * Label, description and error around a control. React Native has no
 * `<label for>`, so name the control yourself (`aria-label`); `TextField`
 * does this for text inputs.
 */
export function Field({
  label,
  description,
  error,
  optional,
  children,
  style,
}: FieldProps) {
  return (
    <View style={[styles.field, style]}>
      <Text size="sm" weight="medium" aria-hidden>
        {label}
        {optional ? (
          <Text size="sm" tone="muted">
            {" (optional)"}
          </Text>
        ) : null}
      </Text>
      {description ? (
        <Text size="sm" tone="muted" aria-hidden>
          {description}
        </Text>
      ) : null}
      {children}
      <FieldError message={error} />
    </View>
  );
}

/** A field's error message, announced politely when it appears. */
export function FieldError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <Text
      size="sm"
      tone="destructive"
      aria-live="polite"
      accessibilityLiveRegion="polite"
    >
      {message}
    </Text>
  );
}

/** The hint screen readers read after a field's name: its error, then its description. */
export function fieldHint(
  description?: string,
  error?: string | null,
): string | undefined {
  const parts = [error, description].filter((part): part is string =>
    Boolean(part?.trim()),
  );
  if (parts.length === 0) return undefined;
  // "Enter a title." + "Max 80 characters" → "Enter a title. Max 80 characters"
  return parts
    .map((part, i) =>
      i < parts.length - 1 && !/[.!?]$/.test(part.trim())
        ? `${part.trim()}.`
        : part.trim(),
    )
    .join(" ");
}

export interface TextFieldProps extends InputProps {
  label: string;
  description?: string;
  error?: string | null;
  optional?: boolean;
  /** Multi-line. */
  multiline?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * TextField
 *
 * `Field` + `Input` (or `Textarea` with `multiline`), wired for screen
 * readers: the input is named by `label` and its hint reads the error and
 * description.
 */
export const TextField = React.forwardRef<
  React.ComponentRef<typeof TextInput>,
  TextFieldProps
>(function TextField(
  { label, description, error, optional, multiline, containerStyle, ...props },
  ref,
) {
  const Control = multiline ? Textarea : Input;
  return (
    <Field
      label={label}
      description={description}
      error={error}
      optional={optional}
      style={containerStyle}
    >
      <Control
        ref={ref}
        aria-label={label}
        accessibilityHint={fieldHint(description, error)}
        invalid={Boolean(error)}
        {...props}
      />
    </Field>
  );
});

// ─── Checkbox ─────────────────────────────────────────────────────────────────

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Visible label; also the accessible name. */
  label?: string;
  /** Accessible name when there's no visible `label`. */
  "aria-label"?: string;
  disabled?: boolean;
  /** Strike the label through when checked (ingredient checklists). */
  strikeThroughWhenChecked?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Checkbox: `role="checkbox"`; the whole row is the touch target. */
export function Checkbox({
  checked,
  onCheckedChange,
  label,
  "aria-label": ariaLabel,
  disabled,
  strikeThroughWhenChecked,
  style,
}: CheckboxProps) {
  const theme = useKkdsTheme();
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel ?? label}
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      hitSlop={label ? undefined : 12}
      style={[styles.checkboxRow, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View
        style={[
          styles.checkbox,
          {
            borderRadius: theme.tokens.radius.sm - 2,
            borderColor: checked ? theme.colors.primary : theme.colors.input,
            backgroundColor: checked ? theme.colors.primary : "transparent",
          },
        ]}
      >
        {checked ? (
          <Icon icon={Check} size={14} color="primaryForeground" />
        ) : null}
      </View>
      {label ? (
        <Text
          size="base"
          aria-hidden
          style={
            checked && strikeThroughWhenChecked ? styles.struck : undefined
          }
          tone={checked && strikeThroughWhenChecked ? "muted" : "default"}
        >
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

// ─── Switch ───────────────────────────────────────────────────────────────────

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** Visible label; also the accessible name. */
  label: string;
  description?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Switch: the platform switch in KKDS colors, with a visible label. */
export function Switch({
  value,
  onValueChange,
  label,
  description,
  disabled,
  style,
}: SwitchProps) {
  const theme = useKkdsTheme();
  return (
    <View style={[styles.switchRow, style]}>
      <View style={styles.switchText} aria-hidden>
        <Text size="base">{label}</Text>
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      <RNSwitch
        aria-label={label}
        accessibilityHint={description}
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: theme.colors.input, true: theme.colors.primary }}
        thumbColor={theme.colors.background}
        ios_backgroundColor={theme.colors.input}
      />
    </View>
  );
}

// ─── Tabs (segmented) ─────────────────────────────────────────────────────────

export interface TabsOption<V extends string = string> {
  value: V;
  label: string;
}

export interface TabsProps<V extends string = string> {
  value: V;
  onValueChange: (value: V) => void;
  options: readonly TabsOption<V>[];
  /** Names the tab list. */
  "aria-label": string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Tabs
 *
 * A segmented control: `role="tablist"` with `role="tab"` items and
 * `aria-selected`. Render the selected panel yourself under it.
 */
export function Tabs<V extends string = string>({
  value,
  onValueChange,
  options,
  "aria-label": ariaLabel,
  style,
}: TabsProps<V>) {
  const theme = useKkdsTheme();
  return (
    <View
      role="tablist"
      aria-label={ariaLabel}
      style={[
        styles.tabs,
        {
          backgroundColor: theme.colors.muted,
          borderRadius: theme.tokens.radius.lg,
        },
        style,
      ]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            role="tab"
            aria-selected={selected}
            onPress={() => onValueChange(option.value)}
            style={[
              styles.tab,
              {
                borderRadius: theme.tokens.radius.md,
                backgroundColor: selected
                  ? theme.colors.background
                  : "transparent",
              },
            ]}
          >
            <Text
              size="sm"
              weight="medium"
              tone={selected ? "default" : "muted"}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  textarea: { minHeight: 88, paddingTop: 10 },
  field: { gap: 6 },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  struck: { textDecorationLine: "line-through" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 44,
  },
  switchText: { flex: 1, gap: 2 },
  tabs: { flexDirection: "row", padding: 4, gap: 4 },
  tab: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
});
