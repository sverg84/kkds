import { useCallback } from "react";
import { useAnnouncement, type Announcement } from "./use-announcement";
import { useControllableState } from "./use-controllable-state";

/** "1 serving", "6 servings". */
export function formatServings(n: number): string {
  return `${n} ${n === 1 ? "serving" : "servings"}`;
}

/** Rounds to a whole number and keeps it within `min`…`max`. */
export function clampServings(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

export interface UseServingsStepperOptions {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. Default: 4. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Default: 1. */
  min?: number;
  /** Default: 99. */
  max?: number;
  /** Announcement after a − / + press. Default: `formatServings`. */
  formatAnnouncement?: (value: number) => string;
}

export interface ServingsStepperState {
  value: number;
  min: number;
  max: number;
  canDecrement: boolean;
  canIncrement: boolean;
  /** Steps down by one and announces the new value. */
  decrement: () => void;
  /** Steps up by one and announces the new value. */
  increment: () => void;
  /** Sets a typed value, clamped. Typed values are not announced. */
  setValue: (value: number) => void;
  /** Parses typed text; ignores it if it isn't a number. */
  setText: (text: string) => void;
  announcement: Announcement;
}

/** Servings state for ServingsStepper: clamping, − / +, and announcements. */
export function useServingsStepper({
  value,
  defaultValue = 4,
  onValueChange,
  min = 1,
  max = 99,
  formatAnnouncement = formatServings,
}: UseServingsStepperOptions): ServingsStepperState {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: clampServings(defaultValue, min, max),
    onChange: onValueChange,
  });
  const [announcement, announce] = useAnnouncement();

  const setValue = useCallback(
    (next: number) => {
      const clamped = clampServings(next, min, max);
      if (clamped !== current) setCurrent(clamped);
    },
    [current, setCurrent, min, max],
  );

  const step = useCallback(
    (delta: number) => {
      const next = clampServings(current + delta, min, max);
      if (next === current) return;
      setCurrent(next);
      announce(formatAnnouncement(next));
    },
    [current, setCurrent, min, max, announce, formatAnnouncement],
  );

  const setText = useCallback(
    (text: string) => {
      const parsed = Number.parseInt(text, 10);
      if (!Number.isNaN(parsed)) setValue(parsed);
    },
    [setValue],
  );

  return {
    value: current,
    min,
    max,
    canDecrement: current > min,
    canIncrement: current < max,
    decrement: () => step(-1),
    increment: () => step(1),
    setValue,
    setText,
    announcement,
  };
}
