"use client";

import * as React from "react";
import { NumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import { formatServings } from "@sverg84/kkds-common/react";
import { Label } from "../ui/label";
import { cn } from "../../lib/utils";

export interface ServingsStepperProps {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. Default: 4. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  /** Visible label. Default: "Servings". */
  label?: string;
  /** Hide the label visually (it stays the input's accessible name). */
  hideLabel?: boolean;
  /** Unit for announcements. Default: n === 1 ? "serving" : "servings". */
  formatAnnouncement?: (value: number) => string;
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

const buttonClassName =
  "flex size-9 shrink-0 items-center justify-center text-foreground outline-none transition-colors hover:bg-muted focus-visible:relative focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:size-4";

/**
 * ServingsStepper
 *
 * A number field with − / + buttons for choosing servings. Pair with
 * `IngredientList scale={servings / recipe.servings}`.
 *
 * **Accessibility:**
 * - A labelled `<input>` (Base UI NumberField): typing, Arrow Up/Down,
 *   Shift+Arrow for ×10, and Home/End for min/max all work.
 * - The − / + buttons are named "Decrease servings" / "Increase servings" and
 *   are 36px targets.
 * - Button presses don't move focus, so the new value is announced politely
 *   ("6 servings"); typed values are not echoed.
 *
 * **`"use client"` boundary:** Required.
 */
export function ServingsStepper({
  value,
  defaultValue = 4,
  onValueChange,
  min = 1,
  max = 99,
  label = "Servings",
  hideLabel = false,
  formatAnnouncement = formatServings,
  name,
  id,
  disabled,
  className,
}: ServingsStepperProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const [announcement, setAnnouncement] = React.useState("");
  const noun = label.toLowerCase();

  return (
    <NumberField.Root
      data-slot="servings-stepper"
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      onValueChange={(next, details) => {
        if (next === null) return;
        onValueChange?.(next);
        if (
          details.reason === "increment-press" ||
          details.reason === "decrement-press"
        ) {
          setAnnouncement(formatAnnouncement(next));
        }
      }}
      min={min}
      max={max}
      id={inputId}
      name={name}
      disabled={disabled}
      className={cn("flex flex-col gap-2", className)}
    >
      <Label htmlFor={inputId} className={cn(hideLabel && "sr-only")}>
        {label}
      </Label>
      <NumberField.Group className="flex w-fit items-center overflow-hidden rounded-md border border-input shadow-xs">
        <NumberField.Decrement
          aria-label={`Decrease ${noun}`}
          className={cn(buttonClassName, "border-r border-input")}
        >
          <Minus aria-hidden="true" />
        </NumberField.Decrement>
        {/* The input's id comes from Root, which keeps the buttons'
            aria-controls pointing at it. */}
        <NumberField.Input
          className="h-9 w-14 bg-transparent text-center text-base tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 md:text-sm"
        />
        <NumberField.Increment
          aria-label={`Increase ${noun}`}
          className={cn(buttonClassName, "border-l border-input")}
        >
          <Plus aria-hidden="true" />
        </NumberField.Increment>
      </NumberField.Group>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </NumberField.Root>
  );
}
