"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "../ui/field";
import { cn } from "../../lib/utils";

const FOCUSABLE =
  'input:not([type="hidden"]), textarea, select, button, [tabindex]:not([tabindex="-1"])';

/** Generates a stable id for a new row. */
export function createRowId(): string {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export interface RepeatableFieldListRow<T> {
  /** Zero-based position. */
  index: number;
  /** One-based position for labels: "Amount, ingredient 3". */
  position: number;
  /** Replace this row's item. */
  update: (next: T) => void;
  /** Remove this row (same as its Remove button). */
  remove: () => void;
}

export interface RepeatableFieldListProps<T> {
  /** Group name shown as the fieldset legend, e.g. "Ingredients". */
  legend: string;
  description?: React.ReactNode;
  items: readonly T[];
  onItemsChange: (items: T[]) => void;
  /** Creates an empty row. Give it a fresh stable key (see `createRowId`). */
  createItem: () => T;
  /** Stable key per item — never the index, or focus will land on the wrong row. */
  getKey: (item: T) => string;
  /** Renders a row's fields. Label every control, e.g. `aria-label={\`Amount, ingredient ${row.position}\`}`. */
  renderItem: (item: T, row: RepeatableFieldListRow<T>) => React.ReactNode;
  /** Singular noun for labels and announcements. Default: "item". */
  itemNoun?: string;
  /** Plural noun. Default: `${itemNoun}s`. */
  itemNounPlural?: string;
  /** Short description of an item for its Remove button: "Remove ingredient 3: flour". */
  describeItem?: (item: T) => string | undefined;
  /** Add button text. Default: `Add ${itemNoun}`. */
  addLabel?: string;
  minItems?: number;
  maxItems?: number;
  /** Rendered above the rows, e.g. visual column headings (mark them `aria-hidden`). */
  header?: React.ReactNode;
  className?: string;
}

/**
 * RepeatableFieldList
 *
 * A fieldset of add/remove rows — the base for ingredient and step editors.
 * Controlled: you own `items`; the component owns layout, labels, focus, and
 * announcements.
 *
 * **Accessibility:**
 * - `<fieldset>` + `<legend>` name the group; rows are an `<ol>` so position
 *   and count are announced.
 * - Remove buttons are icon buttons named with position and content:
 *   "Remove ingredient 3: flour".
 * - Focus is managed: Add moves focus to the new row's first field; Remove
 *   moves it to the row that took its place (or the previous row, or the Add
 *   button), so keyboard users are never dropped to the top of the page.
 * - Changes are announced politely: "Ingredient 4 added",
 *   "Ingredient 2 removed. 3 ingredients."
 *
 * **`"use client"` boundary:** Required.
 */
export function RepeatableFieldList<T>({
  legend,
  description,
  items,
  onItemsChange,
  createItem,
  getKey,
  renderItem,
  itemNoun = "item",
  itemNounPlural,
  describeItem,
  addLabel,
  minItems = 0,
  maxItems = Infinity,
  header,
  className,
}: RepeatableFieldListProps<T>) {
  const plural = itemNounPlural ?? `${itemNoun}s`;
  const Noun = itemNoun.charAt(0).toUpperCase() + itemNoun.slice(1);
  const rowRefs = React.useRef(new Map<string, HTMLLIElement>());
  const addRef = React.useRef<HTMLButtonElement>(null);
  const [pendingFocus, setPendingFocus] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  React.useEffect(() => {
    if (pendingFocus === null) return;
    const target =
      pendingFocus === "@add"
        ? addRef.current
        : rowRefs.current.get(pendingFocus)?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
    setPendingFocus(null);
  }, [pendingFocus, items]);

  const add = () => {
    const item = createItem();
    onItemsChange([...items, item]);
    setPendingFocus(getKey(item));
    setAnnouncement(`${Noun} ${items.length + 1} added`);
  };

  const removeAt = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    onItemsChange(next);
    const neighbour = next[index] ?? next[index - 1];
    setPendingFocus(neighbour ? getKey(neighbour) : "@add");
    setAnnouncement(
      `${Noun} ${index + 1} removed. ${next.length} ${next.length === 1 ? itemNoun : plural}.`,
    );
  };

  const canRemove = items.length > minItems;
  const canAdd = items.length < maxItems;

  return (
    <FieldSet data-slot="repeatable-field-list" className={cn("gap-3", className)}>
      <FieldLegend variant="label" className="mb-0">
        {legend}
      </FieldLegend>
      {description && <FieldDescription>{description}</FieldDescription>}
      {header}
      <ol className="flex flex-col gap-2">
        {items.map((item, index) => {
          const key = getKey(item);
          const detail = describeItem?.(item)?.trim();
          return (
            <li
              key={key}
              ref={(node) => {
                if (node) rowRefs.current.set(key, node);
                else rowRefs.current.delete(key);
              }}
              className="flex items-start gap-2"
            >
              <div className="min-w-0 flex-1">
                {renderItem(item, {
                  index,
                  position: index + 1,
                  update: (nextItem) =>
                    onItemsChange(items.map((it, i) => (i === index ? nextItem : it))),
                  remove: () => removeAt(index),
                })}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={!canRemove}
                aria-label={`Remove ${itemNoun} ${index + 1}${detail ? `: ${detail}` : ""}`}
                onClick={() => removeAt(index)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>
      <Button
        ref={addRef}
        type="button"
        variant="outline"
        className="w-fit"
        disabled={!canAdd}
        onClick={add}
      >
        <Plus aria-hidden="true" />
        {addLabel ?? `Add ${itemNoun}`}
      </Button>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </FieldSet>
  );
}
