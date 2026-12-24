import { Easing, type EasingFunction } from "react-native";
import { type MotionSpec } from "@sverg84/kkds-common";

/** `cubic-bezier(x1, y1, x2, y2)` → React Native easing; anything else is linear. */
export function parseEasing(css: string): EasingFunction {
  const match = /cubic-bezier\(([^)]+)\)/.exec(css);
  if (!match) return Easing.linear;
  const [x1, y1, x2, y2] = match[1]!.split(",").map((n) => Number(n.trim()));
  if ([x1, y1, x2, y2].some((n) => n === undefined || Number.isNaN(n)))
    return Easing.linear;
  return Easing.bezier(x1!, y1!, x2!, y2!);
}

/**
 * A semantic motion intent as `Animated.timing` options:
 * `Animated.timing(value, { toValue: 1, ...motionToAnimated(motion.overlay.enter), useNativeDriver: true })`.
 */
export function motionToAnimated(spec: MotionSpec): {
  duration: number;
  easing: EasingFunction;
} {
  return { duration: spec.duration, easing: parseEasing(spec.ease) };
}
