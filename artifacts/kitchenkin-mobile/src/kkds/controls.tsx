import * as React from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Check, Heart, Minus, Plus, Search, X } from "lucide-react-native";
import {
  useServingsStepper,
  useTagSelection,
} from "@sverg84/kkds-common/react";
import { useKkdsTheme, withAlpha } from "../theme/theme";
import { announce, useAnnounce } from "../primitives/announce";
import { Button } from "../primitives/button";
import { Icon } from "../primitives/icon";
import { Text, textStyle } from "../primitives/text";

// ─── FavoriteButton ───────────────────────────────────────────────────────────

export interface FavoriteButtonProps {
  /** Names the button: "Save {recipeTitle} to favorites". */
  recipeTitle: string;
  /** Controlled state. */
  pressed?: boolean;
  /** Initial state when uncontrolled. */
  defaultPressed?: boolean;
  /**
   * Called with the new state. Return a promise to keep the optimistic state
   * until it settles; a rejection reverts it and announces the failure.
   */
  onPressedChange?: (pressed: boolean) => void | Promise<void>;
  /** Accessible name. Default: "Save {recipeTitle} to favorites". */
  label?: string;
  /** Show "Favorite" next to the heart. */
  showLabel?: boolean;
  /** Visible text with `showLabel`. Default: "Favorite". */
  visibleLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * FavoriteButton
 *
 * A heart toggle (`role="switch"`, `aria-checked`) that updates
 * optimistically and announces "Saved to favorites" / "Removed from
 * favorites", or the failure.
 */
export function FavoriteButton({
  recipeTitle,
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  label,
  showLabel = false,
  visibleLabel = "Favorite",
  disabled,
  style,
}: FavoriteButtonProps) {
  const theme = useKkdsTheme();
  const [internal, setInternal] = React.useState(defaultPressed);
  const [optimistic, setOptimistic] = React.useState<boolean | null>(null);
  const pressed = optimistic ?? pressedProp ?? internal;

  const handleChange = (next: boolean) => {
    setOptimistic(next);
    announce(next ? "Saved to favorites" : "Removed from favorites");
    const settle = (ok: boolean) => {
      setOptimistic(null);
      if (ok) {
        if (pressedProp === undefined) setInternal(next);
      } else {
        announce("Couldn't update favorites. Try again.");
      }
    };
    let result: void | Promise<void>;
    try {
      result = onPressedChange?.(next);
    } catch {
      settle(false);
      return;
    }
    if (result instanceof Promise)
      result.then(
        () => settle(true),
        () => settle(false),
      );
    else settle(true);
  };

  return (
    <Pressable
      role="switch"
      aria-checked={pressed}
      aria-label={label ?? `Save ${recipeTitle} to favorites`}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      onPress={() => handleChange(!pressed)}
      style={({ pressed: down }) => [
        styles.favorite,
        {
          borderColor: theme.colors.input,
          borderRadius: theme.tokens.radius.md,
          backgroundColor: down ? theme.colors.muted : theme.colors.background,
          paddingHorizontal: showLabel ? 12 : 0,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <Heart
        size={16}
        color={pressed ? theme.colors.primaryText : theme.colors.foreground}
        fill={pressed ? theme.colors.primaryText : "transparent"}
        aria-hidden
      />
      {showLabel ? (
        <Text size="sm" weight="medium" aria-hidden>
          {visibleLabel}
        </Text>
      ) : null}
    </Pressable>
  );
}

// ─── ServingsStepper ──────────────────────────────────────────────────────────

export interface ServingsStepperProps {
  value?: number;
  /** Default: 4. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Default: 1. */
  min?: number;
  /** Default: 99. */
  max?: number;
  /** Visible label and the field's name. Default: "Servings". */
  label?: string;
  /** Hide the visible label (it stays the accessible name). */
  hideLabel?: boolean;
  formatAnnouncement?: (value: number) => string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * ServingsStepper
 *
 * − / value / + for servings. The value is an adjustable element: screen
 * reader users swipe up or down to change it, and − / + presses are
 * announced ("6 servings").
 */
export function ServingsStepper({
  value,
  defaultValue = 4,
  onValueChange,
  min = 1,
  max = 99,
  label = "Servings",
  hideLabel = false,
  formatAnnouncement,
  disabled,
  style,
}: ServingsStepperProps) {
  const theme = useKkdsTheme();
  const stepper = useServingsStepper({
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    formatAnnouncement,
  });
  useAnnounce(stepper.announcement);
  const noun = label.toLowerCase();
  const border = { borderColor: theme.colors.input };

  return (
    <View style={[styles.stepperRoot, style]}>
      {hideLabel ? null : (
        <Text size="sm" weight="medium" aria-hidden>
          {label}
        </Text>
      )}
      <View
        style={[
          styles.stepper,
          border,
          { borderRadius: theme.tokens.radius.md, opacity: disabled ? 0.5 : 1 },
        ]}
      >
        <Pressable
          role="button"
          aria-label={`Decrease ${noun}`}
          aria-disabled={disabled || !stepper.canDecrement || undefined}
          disabled={disabled || !stepper.canDecrement}
          onPress={stepper.decrement}
          style={[styles.stepperButton, border, { borderRightWidth: 1 }]}
        >
          <Icon
            icon={Minus}
            color={stepper.canDecrement ? "foreground" : "mutedForeground"}
          />
        </Pressable>
        <View
          accessibilityRole="adjustable"
          accessible
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={stepper.value}
          aria-valuetext={String(stepper.value)}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === "increment")
              stepper.increment();
            if (event.nativeEvent.actionName === "decrement")
              stepper.decrement();
          }}
          style={styles.stepperValue}
        >
          <Text size="base" weight="medium">
            {stepper.value}
          </Text>
        </View>
        <Pressable
          role="button"
          aria-label={`Increase ${noun}`}
          aria-disabled={disabled || !stepper.canIncrement || undefined}
          disabled={disabled || !stepper.canIncrement}
          onPress={stepper.increment}
          style={[styles.stepperButton, border, { borderLeftWidth: 1 }]}
        >
          <Icon
            icon={Plus}
            color={stepper.canIncrement ? "foreground" : "mutedForeground"}
          />
        </Pressable>
      </View>
    </View>
  );
}

// ─── TagPicker ────────────────────────────────────────────────────────────────

export interface TagPickerOption {
  value: string;
  label: string;
}

export interface TagPickerProps {
  /** Names the group, e.g. "Tags". */
  legend: string;
  options: readonly TagPickerOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  description?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * TagPicker
 *
 * Multi-select chips. Each chip is a checkbox (`aria-checked`), and selected
 * chips show a check mark as well as the filled color.
 */
export function TagPicker({
  legend,
  options,
  value,
  defaultValue,
  onValueChange,
  description,
  disabled,
  style,
}: TagPickerProps) {
  const theme = useKkdsTheme();
  const selection = useTagSelection({ value, defaultValue, onValueChange });
  return (
    <View style={[styles.tagPicker, style]}>
      <View style={styles.tagLegend} aria-hidden>
        <Text size="sm" weight="medium">
          {legend}
        </Text>
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      <View role="group" aria-label={legend} style={styles.chips}>
        {options.map((option) => {
          const checked = selection.isSelected(option.value);
          return (
            <Pressable
              key={option.value}
              role="checkbox"
              aria-checked={checked}
              aria-disabled={disabled || undefined}
              disabled={disabled}
              onPress={() => selection.toggle(option.value)}
              style={[
                styles.chip,
                {
                  borderRadius: theme.tokens.radius.full,
                  borderColor: checked
                    ? theme.colors.secondary
                    : theme.colors.input,
                  backgroundColor: checked
                    ? theme.colors.secondary
                    : "transparent",
                  opacity: disabled ? 0.5 : 1,
                },
              ]}
            >
              {checked ? (
                <Icon icon={Check} size={14} color="secondaryForeground" />
              ) : null}
              <Text
                size="sm"
                weight="medium"
                color={checked ? "secondaryForeground" : "foreground"}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// ─── LoadMore ─────────────────────────────────────────────────────────────────

export interface LoadMoreProps {
  onLoadMore: () => void;
  hasMore: boolean;
  loading?: boolean;
  /** Default: "Load more recipes". */
  label?: string;
  /** Shown when `hasMore` is false. Default: nothing. */
  endMessage?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * LoadMore
 *
 * The footer of a paginated list: a "Load more" button (busy while
 * loading), or `endMessage` once there's nothing left. Use it as a
 * `FlatList` footer alongside `onEndReached`, so screen reader and switch
 * users can load more without scrolling.
 */
export function LoadMore({
  onLoadMore,
  hasMore,
  loading = false,
  label = "Load more recipes",
  endMessage,
  style,
}: LoadMoreProps) {
  if (!hasMore) {
    return endMessage ? (
      <View style={[styles.loadMore, style]}>
        <Text size="sm" tone="muted">
          {endMessage}
        </Text>
      </View>
    ) : null;
  }
  return (
    <View style={[styles.loadMore, style]}>
      <Button variant="outline" loading={loading} onPress={onLoadMore}>
        {label}
      </Button>
    </View>
  );
}

// ─── RecipeSearchBar ──────────────────────────────────────────────────────────

export interface RecipeSearchBarProps {
  value: string;
  onValueChange: (value: string) => void;
  /** Default: "Search recipes…". */
  placeholder?: string;
  /** Called by the clear button after it empties the field. */
  onClear?: () => void;
  /** Default: "Search recipes". */
  ariaLabel?: string;
  /** Called on the keyboard's Search key. */
  onSubmit?: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * RecipeSearchBar
 *
 * A search field with an icon, a clear button while it has text, and the
 * keyboard's Search key wired to `onSubmit`.
 */
export function RecipeSearchBar({
  value,
  onValueChange,
  placeholder = "Search recipes…",
  onClear,
  ariaLabel = "Search recipes",
  onSubmit,
  style,
}: RecipeSearchBarProps) {
  const theme = useKkdsTheme();
  const inputRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <View
      accessibilityRole="search"
      style={[
        styles.search,
        {
          borderColor: theme.colors.input,
          borderRadius: theme.tokens.radius.lg,
          backgroundColor: withAlpha(theme.colors.input, 0.08),
        },
        style,
      ]}
    >
      <Icon icon={Search} color="mutedForeground" />
      <TextInput
        ref={inputRef}
        aria-label={ariaLabel}
        value={value}
        onChangeText={onValueChange}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.mutedForeground}
        selectionColor={theme.colors.primary}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        enterKeyHint="search"
        inputMode="search"
        onSubmitEditing={() => onSubmit?.(value)}
        style={[
          textStyle(theme, "base"),
          styles.searchInput,
          { color: theme.colors.foreground },
        ]}
      />
      {value ? (
        <Pressable
          role="button"
          aria-label="Clear search"
          hitSlop={8}
          onPress={() => {
            onValueChange("");
            onClear?.();
            inputRef.current?.focus();
          }}
          style={styles.searchClear}
        >
          <Icon icon={X} color="mutedForeground" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  favorite: {
    minWidth: 44,
    minHeight: 44,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  stepperRoot: { gap: 6, alignItems: "flex-start" },
  stepper: {
    flexDirection: "row",
    alignItems: "stretch",
    borderWidth: 1,
    overflow: "hidden",
  },
  stepperButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: {
    minWidth: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  tagPicker: { gap: 10 },
  tagLegend: { gap: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    minHeight: 36,
    paddingHorizontal: 12,
  },
  loadMore: { alignItems: "center", paddingVertical: 16 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    paddingLeft: 12,
  },
  searchInput: { flex: 1, minHeight: 44, paddingVertical: 10 },
  searchClear: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
