"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { useControllableState } from "../../lib/use-controllable-state";
import { cn } from "../../lib/utils";

export interface TagPickerOption {
  value: string;
  label: string;
}

export interface TagPickerProps {
  /** Group name shown as the fieldset legend, e.g. "Tags". */
  legend: string;
  options: readonly TagPickerOption[];
  /** Controlled selection. */
  value?: string[];
  /** Initial selection when uncontrolled. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Helper text below the legend. */
  description?: React.ReactNode;
  /** When set, selected values are submitted with native forms as repeated `name` fields. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * TagPicker
 *
 * Multi-select of recipe tags as toggle chips — for create/edit forms.
 *
 * **When to use:** Choosing several tags from a short, known list (≈ up to 25).
 *
 * **When not to use:** Long or searchable lists — use `Combobox` with
 * `multiple`. A single choice — use `Select`.
 *
 * **Accessibility:**
 * - One group, named by the visible legend text and described by
 *   `description` (a fieldset around it would announce the name twice). The
 *   chips have one tab stop — Tab in, Arrow keys to move, Space to toggle.
 * - Each chip is a toggle button with `aria-pressed`; selected chips also
 *   show a check mark and a filled style, so selection is not colour-only.
 *
 * **`"use client"` boundary:** Required.
 */
export function TagPicker({
  legend,
  options,
  value,
  defaultValue = [],
  onValueChange,
  description,
  name,
  disabled,
  className,
}: TagPickerProps) {
  const legendId = React.useId();
  const descriptionId = `${legendId}-description`;
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });

  return (
    <div data-slot="tag-picker" className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <span id={legendId} className="text-sm font-medium">
          {legend}
        </span>
        {description && (
          <p id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <ToggleGroup
        multiple
        aria-labelledby={legendId}
        aria-describedby={description ? descriptionId : undefined}
        value={selected}
        onValueChange={(next) => setSelected(next)}
        disabled={disabled}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            variant="outline"
            size="sm"
            className="rounded-full aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
          >
            <Check
              aria-hidden="true"
              className="hidden group-aria-pressed/toggle:inline"
            />
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {name &&
        selected.map((tag) => (
          <input key={tag} type="hidden" name={name} value={tag} />
        ))}
    </div>
  );
}
