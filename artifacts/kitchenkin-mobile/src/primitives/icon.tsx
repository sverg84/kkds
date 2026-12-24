import * as React from "react";
import { Platform } from "react-native";
import { useKkdsTheme, type KkdsColors } from "../theme/theme";

/** A lucide-react-native icon component (or any with the same props). */
export type IconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

export interface IconProps {
  icon: IconComponent;
  /** Default: 16. */
  size?: number;
  /** Color role. Default: `foreground`. */
  color?: keyof KkdsColors;
}

/**
 * Icon
 *
 * A decorative icon in a theme color. Icons are hidden from screen readers;
 * the control or text next to them carries the meaning.
 */
export function Icon({
  icon: IconImpl,
  size = 16,
  color = "foreground",
}: IconProps) {
  const theme = useKkdsTheme();
  return (
    <IconHidden>
      <IconImpl size={size} color={theme.colors[color]} strokeWidth={2} />
    </IconHidden>
  );
}

/** Hides decorative content from iOS, Android and web screen readers. */
export function IconHidden({ children }: { children: React.ReactNode }) {
  // A wrapper View would change layout; the props go on a fragment's child instead.
  const child = React.Children.only(children) as React.ReactElement<
    Record<string, unknown>
  >;
  return React.cloneElement(
    child,
    Platform.OS === "web"
      ? { "aria-hidden": true }
      : {
          "aria-hidden": true,
          accessibilityElementsHidden: true,
          importantForAccessibility: "no-hide-descendants",
        },
  );
}
