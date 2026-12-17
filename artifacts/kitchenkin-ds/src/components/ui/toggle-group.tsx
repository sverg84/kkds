"use client";

import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { type VariantProps } from "class-variance-authority";

import { cn } from "#lib/utils";
import { Toggle, toggleVariants } from "#components/ui/toggle";

type ToggleGroupStyle = VariantProps<typeof toggleVariants>;

const ToggleGroupContext = React.createContext<ToggleGroupStyle>({});

/**
 * ToggleGroup — a set of related toggles with one tab stop.
 *
 * Arrow keys move between items (roving focus); Space/Enter toggles. Pass
 * `multiple` to allow several pressed items. Name the group with
 * `aria-label` / `aria-labelledby` (or place it in a `FieldSet` with a
 * legend and point `aria-labelledby` at it).
 */
function ToggleGroup({
  className,
  variant,
  size,
  children,
  ...props
}: ToggleGroupPrimitive.Props & ToggleGroupStyle) {
  const style = React.useMemo(() => ({ variant, size }), [variant, size]);
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      {...props}
    >
      <ToggleGroupContext.Provider value={style}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

/** A toggle inside a ToggleGroup. `value` identifies it in the group value. */
function ToggleGroupItem({
  variant,
  size,
  ...props
}: React.ComponentProps<typeof Toggle> & { value: string }) {
  const group = React.useContext(ToggleGroupContext);
  return (
    <Toggle
      data-slot="toggle-group-item"
      variant={variant ?? group.variant}
      size={size ?? group.size}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
