import * as React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  useKkdsTheme,
  withAlpha,
  type KkdsColors,
  type KkdsTheme,
} from "../theme/theme";
import { Icon, IconHidden, type IconComponent } from "./icon";
import { Text, type TextSize } from "./text";

export type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";
export type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonProps extends Omit<
  PressableProps,
  "children" | "style"
> {
  /** Button text. For icon-only buttons use `size="icon"`, `icon`, and `aria-label`. */
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon before the label. */
  icon?: IconComponent;
  /** Shows a spinner, marks the button busy, and ignores presses. */
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

interface VariantColors {
  background: string;
  border: string;
  text: keyof KkdsColors;
  pressed: string;
}

function variantColors(
  theme: KkdsTheme,
  variant: ButtonVariant,
): VariantColors {
  const c = theme.colors;
  switch (variant) {
    case "destructive":
      return {
        background: c.destructive,
        border: c.destructive,
        text: "destructiveForeground",
        pressed: withAlpha(c.destructive, 0.85),
      };
    case "outline":
      return {
        background: "transparent",
        border: c.input,
        text: "foreground",
        pressed: c.muted,
      };
    case "secondary":
      return {
        background: c.secondary,
        border: c.secondary,
        text: "secondaryForeground",
        pressed: withAlpha(c.secondary, 0.8),
      };
    case "ghost":
      return {
        background: "transparent",
        border: "transparent",
        text: "foreground",
        pressed: withAlpha(c.accent, 0.4),
      };
    case "link":
      return {
        background: "transparent",
        border: "transparent",
        text: "primaryText",
        pressed: "transparent",
      };
    default:
      return {
        background: c.primary,
        border: c.primary,
        text: "primaryForeground",
        pressed: withAlpha(c.primary, 0.85),
      };
  }
}

/** Visual heights; every size keeps a 44pt touch target (WCAG 2.5.5, Apple HIG). */
const SIZE: Record<
  ButtonSize,
  { height: number; paddingHorizontal: number; text: TextSize }
> = {
  default: { height: 44, paddingHorizontal: 16, text: "sm" },
  sm: { height: 36, paddingHorizontal: 12, text: "xs" },
  lg: { height: 48, paddingHorizontal: 32, text: "base" },
  icon: { height: 44, paddingHorizontal: 0, text: "sm" },
};

/**
 * Button
 *
 * The web Button's variants and sizes on `Pressable`. `role="button"`, with
 * `aria-disabled` and `aria-busy` while `loading`.
 *
 * **Accessibility:** Label icon-only buttons with `aria-label`. Small
 * buttons get `hitSlop` so the touch target stays 44pt.
 */
export const Button = React.forwardRef<
  React.ComponentRef<typeof View>,
  ButtonProps
>(function Button(
  {
    children,
    variant = "default",
    size = "default",
    icon,
    loading = false,
    disabled,
    style,
    hitSlop,
    ...props
  },
  ref,
) {
  const theme = useKkdsTheme();
  const colors = variantColors(theme, variant);
  const metrics = SIZE[size];
  const inactive = Boolean(disabled) || loading;
  const slop = metrics.height < 44 ? (44 - metrics.height) / 2 : undefined;

  return (
    <Pressable
      ref={ref}
      role="button"
      aria-disabled={inactive || undefined}
      aria-busy={loading || undefined}
      disabled={inactive}
      hitSlop={hitSlop ?? slop}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: metrics.height,
          minWidth: size === "icon" ? metrics.height : undefined,
          paddingHorizontal: metrics.paddingHorizontal,
          borderRadius: theme.tokens.radius.md,
          backgroundColor:
            pressed && !inactive ? colors.pressed : colors.background,
          borderColor: colors.border,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      {...props}
    >
      {loading ? (
        // The button itself is aria-busy; the spinner is decoration.
        <IconHidden>
          <ActivityIndicator size="small" color={theme.colors[colors.text]} />
        </IconHidden>
      ) : icon ? (
        <Icon icon={icon} color={colors.text} />
      ) : null}
      {typeof children === "string" ? (
        <Text
          size={metrics.text}
          weight="medium"
          color={colors.text}
          style={variant === "link" ? styles.link : undefined}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
  },
  link: {
    textDecorationLine: "underline",
  },
});
