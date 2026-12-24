import { useCallback } from "react";
import { useControllableState } from "./use-controllable-state";

export interface UseTagSelectionOptions {
  /** Controlled selection. */
  value?: string[];
  /** Initial selection when uncontrolled. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export interface TagSelection {
  selected: string[];
  isSelected: (value: string) => boolean;
  /** Adds the tag if it isn't selected, removes it if it is. Keeps selection order. */
  toggle: (value: string) => void;
  setSelected: (value: string[]) => void;
}

/** Multi-select state for TagPicker, controlled or uncontrolled. */
export function useTagSelection({
  value,
  defaultValue = [],
  onValueChange,
}: UseTagSelectionOptions): TagSelection {
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const isSelected = useCallback(
    (tag: string) => selected.includes(tag),
    [selected],
  );
  const toggle = useCallback(
    (tag: string) =>
      setSelected(
        selected.includes(tag)
          ? selected.filter((t) => t !== tag)
          : [...selected, tag],
      ),
    [selected, setSelected],
  );
  return { selected, isSelected, toggle, setSelected };
}
