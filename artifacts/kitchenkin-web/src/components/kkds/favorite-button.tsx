"use client";

import * as React from "react";
import { Heart } from "lucide-react";
import { Toggle } from "../ui/toggle";
import { cn } from "../../lib/utils";

export interface FavoriteButtonProps {
  /** Recipe title, used in the accessible name ("Save Pasta Carbonara to favorites"). */
  recipeTitle: string;
  /** Controlled pressed (saved) state. */
  pressed?: boolean;
  /** Initial state when uncontrolled. */
  defaultPressed?: boolean;
  /**
   * Called with the new state. Return a promise to make the update optimistic:
   * the button flips immediately and reverts (with an announcement) if the
   * promise rejects.
   */
  onPressedChange?: (pressed: boolean) => void | Promise<void>;
  /**
   * Overrides the accessible name of the icon-only button. Keep it constant —
   * state is conveyed by `aria-pressed`. Ignored when `showLabel` is set.
   */
  label?: string;
  /**
   * Shows visible text beside the heart, e.g. on a recipe detail page. The
   * text stays the same whether saved or not; the outline → filled heart and
   * `aria-pressed` carry the state. Default: false (icon only).
   */
  showLabel?: boolean;
  /** The visible text when `showLabel` is set. Keep it constant. Default: "Favorite". */
  visibleLabel?: string;
  size?: "sm" | "default";
  disabled?: boolean;
  className?: string;
}

/**
 * FavoriteButton
 *
 * A heart toggle that saves a recipe to favorites, with optimistic updates.
 *
 * **When to use:** The `action` slot of `RecipeCard` and recipe detail headers.
 *
 * **Accessibility:**
 * - A toggle button with a constant name ("Save {title} to favorites") and
 *   `aria-pressed` for state — the recommended pattern; changing the label
 *   *and* the state would announce contradictions.
 * - Saved state is an outline → filled heart change, not colour alone.
 * - `showLabel` adds constant visible text ("Favorite"). The accessible name
 *   then starts with that text ("Favorite Pasta Carbonara"), so voice-control
 *   users can say what they see; it never flips to "Favorited", which would
 *   contradict `aria-pressed`.
 * - Outcomes ("Saved to favorites", "Removed from favorites", "Couldn't
 *   update favorites") are announced in a polite live region, so the result
 *   of an async save is not silent.
 *
 * **`"use client"` boundary:** Required.
 */
export function FavoriteButton({
  recipeTitle,
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  label,
  showLabel = false,
  visibleLabel = "Favorite",
  size = "sm",
  disabled,
  className,
}: FavoriteButtonProps) {
  const [internal, setInternal] = React.useState(defaultPressed);
  const [optimistic, setOptimistic] = React.useState<boolean | null>(null);
  const [message, setMessage] = React.useState("");
  const pressed = optimistic ?? pressedProp ?? internal;

  const handleChange = (next: boolean) => {
    setOptimistic(next);
    setMessage(next ? "Saved to favorites" : "Removed from favorites");

    const settle = (ok: boolean) => {
      setOptimistic(null);
      if (ok) {
        if (pressedProp === undefined) setInternal(next);
      } else {
        setMessage("Couldn't update favorites. Try again.");
      }
    };

    let result: void | Promise<void>;
    try {
      result = onPressedChange?.(next);
    } catch {
      settle(false);
      return;
    }
    if (result instanceof Promise) {
      result.then(
        () => settle(true),
        () => settle(false),
      );
    } else {
      settle(true);
    }
  };

  return (
    <span className="inline-flex">
      <Toggle
        data-slot="favorite-button"
        aria-label={
          showLabel ? undefined : (label ?? `Save ${recipeTitle} to favorites`)
        }
        pressed={pressed}
        onPressedChange={handleChange}
        disabled={disabled}
        variant="outline"
        size={size}
        className={cn("bg-background", showLabel && "gap-1.5 px-3", className)}
      >
        <Heart
          aria-hidden="true"
          className={cn(
            "transition-colors motion-reduce:transition-none",
            pressed && "fill-current text-primary-text",
          )}
        />
        {showLabel && (
          <span>
            {/* The space sits outside the sr-only span: name computation trims
                each element's text, which would yield "FavoriteCarbonara". */}
            {visibleLabel} <span className="sr-only">{recipeTitle}</span>
          </span>
        )}
      </Toggle>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {message}
      </span>
    </span>
  );
}
