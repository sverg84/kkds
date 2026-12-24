import * as React from "react";
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { motion } from "@sverg84/kkds-common";
import { motionToAnimated } from "../theme/motion";
import { useKkdsTheme, type KkdsColors } from "../theme/theme";
import { Icon, type IconComponent } from "./icon";
import { Text } from "./text";

// ─── Card ─────────────────────────────────────────────────────────────────────

export interface CardProps extends ViewProps {
  /** Inner padding. Default: 16. */
  padding?: number;
}

/** Card: a bordered surface on the card color. */
export function Card({ padding = 16, style, ...props }: CardProps) {
  const theme = useKkdsTheme();
  return (
    <View
      style={[
        styles.card,
        {
          padding,
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.tokens.radius.xl,
        },
        style,
      ]}
      {...props}
    />
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

const BADGE_COLORS: Record<
  BadgeVariant,
  {
    background: keyof KkdsColors | null;
    text: keyof KkdsColors;
    border: keyof KkdsColors | null;
  }
> = {
  default: { background: "primary", text: "primaryForeground", border: null },
  secondary: {
    background: "secondary",
    text: "secondaryForeground",
    border: null,
  },
  destructive: {
    background: "destructive",
    text: "destructiveForeground",
    border: null,
  },
  outline: { background: null, text: "foreground", border: "input" },
};

export interface BadgeProps extends ViewProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  /** Icon before the text. */
  icon?: IconComponent;
  /** Color role for the icon. Default: the text color. */
  iconColor?: keyof KkdsColors;
}

/** Badge: a small label chip. Never wraps. */
export function Badge({
  children,
  variant = "default",
  icon,
  iconColor,
  style,
  ...props
}: BadgeProps) {
  const theme = useKkdsTheme();
  const colors = BADGE_COLORS[variant];
  return (
    <View
      style={[
        styles.badge,
        {
          borderRadius: theme.tokens.radius.md,
          backgroundColor: colors.background
            ? theme.colors[colors.background]
            : "transparent",
          borderColor: colors.border
            ? theme.colors[colors.border]
            : "transparent",
        },
        style,
      ]}
      {...props}
    >
      {icon ? (
        <Icon icon={icon} size={12} color={iconColor ?? colors.text} />
      ) : null}
      {typeof children === "string" ? (
        <Text size="xs" weight="semibold" color={colors.text} numberOfLines={1}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

// ─── Separator ────────────────────────────────────────────────────────────────

export interface SeparatorProps {
  orientation?: "horizontal" | "vertical";
  style?: StyleProp<ViewStyle>;
}

/** Separator: a hairline in the border color. Decorative. */
export function Separator({
  orientation = "horizontal",
  style,
}: SeparatorProps) {
  const theme = useKkdsTheme();
  return (
    <View
      aria-hidden
      style={[
        orientation === "horizontal"
          ? { height: StyleSheet.hairlineWidth, alignSelf: "stretch" }
          : { width: StyleSheet.hairlineWidth, alignSelf: "stretch" },
        { backgroundColor: theme.colors.border },
        style,
      ]}
    />
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

export interface SpinnerProps {
  /** Announced name. Default: "Loading". */
  label?: string;
  size?: "small" | "large";
  style?: StyleProp<ViewStyle>;
}

/** Spinner: `ActivityIndicator` in the primary color, named for screen readers. */
export function Spinner({
  label = "Loading",
  size = "small",
  style,
}: SpinnerProps) {
  const theme = useKkdsTheme();
  return (
    <View style={style}>
      {/* ActivityIndicator is a progressbar on iOS, Android and web; it gets the name. */}
      <ActivityIndicator
        size={size}
        color={theme.colors.primaryText}
        aria-label={label}
      />
    </View>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

export interface SkeletonProps {
  width?: ViewStyle["width"];
  /** Default: 16. `null` leaves the height to `style` (e.g. an `aspectRatio`). */
  height?: ViewStyle["height"] | null;
  /** Default: the `md` radius. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Skeleton: a pulsing placeholder block. Decorative; wrap a group of
 * skeletons in a view with `aria-busy` and a label for screen readers.
 */
export function Skeleton({ width, height = 16, radius, style }: SkeletonProps) {
  const theme = useKkdsTheme();
  // oxlint-disable-next-line react/refs -- a stable Animated.Value, never reassigned
  const opacity = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    const half = {
      ...motionToAnimated(motion.skeleton.pulse),
      duration: motion.skeleton.pulse.duration / 2,
    };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.5,
          ...half,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          ...half,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      aria-hidden
      style={[
        {
          width,
          ...(height === null ? null : { height }),
          borderRadius: radius ?? theme.tokens.radius.md,
          backgroundColor: theme.colors.muted,
          opacity,
        },
        style,
      ]}
    />
  );
}

// ─── Empty ────────────────────────────────────────────────────────────────────

export interface EmptyProps {
  title: string;
  description?: string;
  icon?: IconComponent;
  /** Actions under the text, e.g. a Button. */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Empty: an empty state with an optional icon, text and actions. */
export function Empty({
  title,
  description,
  icon,
  children,
  style,
}: EmptyProps) {
  const theme = useKkdsTheme();
  return (
    <View style={[styles.empty, style]}>
      {icon ? (
        <View
          style={[
            styles.emptyIcon,
            {
              backgroundColor: theme.colors.muted,
              borderRadius: theme.tokens.radius.lg,
            },
          ]}
        >
          <Icon icon={icon} size={24} color="mutedForeground" />
        </View>
      ) : null}
      <Text size="lg" weight="semibold" style={styles.center}>
        {title}
      </Text>
      {description ? (
        <Text size="sm" tone="muted" style={styles.center}>
          {description}
        </Text>
      ) : null}
      {children ? <View style={styles.emptyActions}>{children}</View> : null}
    </View>
  );
}

// ─── Alert ────────────────────────────────────────────────────────────────────

export interface AlertProps {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  icon?: IconComponent;
  style?: StyleProp<ViewStyle>;
}

/** Alert: an inline message. `role="alert"` for the destructive variant. */
export function Alert({
  title,
  description,
  variant = "default",
  icon,
  style,
}: AlertProps) {
  const theme = useKkdsTheme();
  const destructive = variant === "destructive";
  return (
    <View
      role={destructive ? "alert" : undefined}
      style={[
        styles.alert,
        {
          borderColor: destructive
            ? theme.colors.destructiveText
            : theme.colors.border,
          backgroundColor: theme.colors.card,
          borderRadius: theme.tokens.radius.lg,
        },
        style,
      ]}
    >
      {icon ? (
        <Icon
          icon={icon}
          color={destructive ? "destructiveText" : "foreground"}
        />
      ) : null}
      <View style={styles.alertText}>
        <Text
          size="sm"
          weight="medium"
          tone={destructive ? "destructive" : "default"}
        >
          {title}
        </Text>
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, gap: 12 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 24,
  },
  emptyIcon: { padding: 12, marginBottom: 4 },
  emptyActions: { marginTop: 8, flexDirection: "row", gap: 8 },
  center: { textAlign: "center" },
  alert: { flexDirection: "row", gap: 12, borderWidth: 1, padding: 16 },
  alertText: { flex: 1, gap: 2 },
});
