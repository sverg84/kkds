import * as React from "react";
import {
  Text as RNText,
  type TextProps as RNTextProps,
  type TextStyle,
} from "react-native";
import { useKkdsTheme, type KkdsColors, type KkdsTheme } from "../theme/theme";

export type TextSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";
/** Text colors that meet WCAG AA on the page, card and muted surfaces. */
export type TextTone = "default" | "muted" | "primary" | "destructive";

const TONE_ROLE: Record<TextTone, keyof KkdsColors> = {
  default: "foreground",
  muted: "mutedForeground",
  primary: "primaryText",
  destructive: "destructiveText",
};

/** Font family, size and line height for a size and weight. */
export function textStyle(
  theme: KkdsTheme,
  size: TextSize = "base",
  weight: TextWeight = "normal",
): TextStyle {
  return {
    fontFamily: theme.fonts[weight],
    fontSize: theme.tokens.fontSize[size],
    lineHeight: theme.tokens.lineHeight[size],
  };
}

export interface TextProps extends RNTextProps {
  /** Default: `base` (16). */
  size?: TextSize;
  /** Default: `normal`. */
  weight?: TextWeight;
  /** Default: `default` (foreground). */
  tone?: TextTone;
  /** A color role, when `tone` doesn't cover it (e.g. `primaryForeground` on a primary fill). */
  color?: keyof KkdsColors;
}

/**
 * Text
 *
 * Body text in Quicksand, sized from the KKDS type scale. React Native picks
 * the font file by family, so `weight` selects the family rather than
 * setting `fontWeight`.
 */
export const Text = React.forwardRef<
  React.ComponentRef<typeof RNText>,
  TextProps
>(function Text(
  {
    size = "base",
    weight = "normal",
    tone = "default",
    color,
    style,
    ...props
  },
  ref,
) {
  const theme = useKkdsTheme();
  return (
    <RNText
      ref={ref}
      style={[
        textStyle(theme, size, weight),
        { color: theme.colors[color ?? TONE_ROLE[tone]] },
        style,
      ]}
      {...props}
    />
  );
});

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

const HEADING_SIZE: Record<HeadingLevel, TextSize> = {
  1: "3xl",
  2: "2xl",
  3: "xl",
  4: "lg",
  5: "base",
  6: "sm",
};

export interface HeadingProps extends Omit<TextProps, "role"> {
  /**
   * Outline level. Screen readers on iOS and Android announce "heading"; on
   * web (react-native-web) it becomes `aria-level`. Default: 2.
   */
  level?: HeadingLevel;
}

/** Heading: `role="heading"`, semibold, sized by level unless `size` is set. */
export const Heading = React.forwardRef<
  React.ComponentRef<typeof RNText>,
  HeadingProps
>(function Heading({ level = 2, size, weight = "semibold", ...props }, ref) {
  // aria-level isn't in React Native's types; react-native-web renders it.
  const levelProps = { "aria-level": level } as Record<string, unknown>;
  return (
    <Text
      ref={ref}
      // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- aria-level is in levelProps
      role="heading"
      size={size ?? HEADING_SIZE[level]}
      weight={weight}
      {...levelProps}
      {...props}
    />
  );
});
