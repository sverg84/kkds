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

/** Error messages for one row, keyed by field name (e.g. `{ name: "Enter an ingredient." }`). */
export type RepeatableFieldRowErrors = Partial<Record<string, string | null | undefined>>;

/** ARIA props that link one field of a row to its error message. */
export interface RepeatableFieldErrorProps {
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
}

export interface RepeatableFieldListRow<T> {
  /** Zero-based position. */
  index: number;
  /** One-based position for labels: "Amount, ingredient 3". */
  position: number;
  /** Replace this row's item. Calls `onItemsChange`; a no-op without it. */
  update: (next: T) => void;
  /** Remove this row (same as its Remove button). */
  remove: () => void;
  /** This row's messages from `getRowErrors`, with empty ones dropped. */
  errors: Record<string, string>;
  /**
   * Spread on the control for `field` to link it to its error:
   * `<Input {...row.errorProps("name")} />` sets `aria-invalid` and
   * `aria-describedby` when that field has a message.
   */
  errorProps: (field: string) => RepeatableFieldErrorProps;
}

export interface RepeatableFieldListProps<T> {
  /** Group name shown as the fieldset legend, e.g. "Ingredients". */
  legend: string;
  description?: React.ReactNode;
  items: readonly T[];
  /**
   * Called with the whole new list on add, remove, and `row.update`. Pair it
   * with `useState`, or with react-hook-form's `Controller` (`field.onChange`).
   * Optional when `onAdd` and `onRemove` are given.
   */
  onItemsChange?: (items: T[]) => void;
  /**
   * Called instead of `onItemsChange` when a row is added — e.g.
   * react-hook-form `useFieldArray`'s `append`.
   */
  onAdd?: (item: T) => void;
  /**
   * Called instead of `onItemsChange` when a row is removed — e.g.
   * react-hook-form `useFieldArray`'s `remove`.
   */
  onRemove?: (index: number) => void;
  /** Creates an empty row. It needs no id. */
  createItem: () => T;
  /**
   * Stable React key per item, e.g. `(field) => field.id` for react-hook-form
   * `useFieldArray` fields. Never the index. Optional: without it (or when it
   * returns `undefined`) the list keeps its own stable keys, so your data
   * doesn't need an `id` field.
   */
  getKey?: (item: T, index: number) => string | undefined;
  /**
   * Error messages for a row, keyed by field: `{ name: "Enter an ingredient." }`.
   * They're shown under the row in a polite live region. Link each control to
   * its message with `row.errorProps(field)`.
   */
  getRowErrors?: (item: T, index: number) => RepeatableFieldRowErrors | undefined;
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

/** Focus request applied once `items` has the expected length. */
interface PendingFocus {
  /** Row to focus, or `null` for the Add button. */
  index: number | null;
  length: number;
}

/**
 * Stable keys for items that have none. Keys follow rows through the list's
 * own adds and removes; outside changes that only grow or shrink the list
 * add or drop keys at the end.
 */
function useInternalKeys(length: number) {
  const keys = React.useRef<string[]>([]);
  if (keys.current.length > length) keys.current = keys.current.slice(0, length);
  while (keys.current.length < length) keys.current.push(createRowId());
  return keys;
}

/**
 * RepeatableFieldList
 *
 * A fieldset of add/remove rows — the base for ingredient and step editors.
 * Controlled: you own `items`; the component owns layout, labels, focus,
 * error display, and announcements.
 *
 * **When to use:** Variable-length groups of fields in a form.
 *
 * **Form libraries:** Rows don't need an `id`. With react-hook-form, either
 * wrap the list in a `Controller` (`items={field.value}`,
 * `onItemsChange={field.onChange}`) or use `useFieldArray`
 * (`items={fields}`, `getKey={(f) => f.id}`, `onAdd={append}`,
 * `onRemove={remove}`, and `register` the row's inputs). Pass validation
 * messages through `getRowErrors`.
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
 * - Row errors render under the row in a polite live region that stays
 *   mounted; `row.errorProps(field)` sets `aria-invalid` and
 *   `aria-describedby` on the field they belong to.
 *
 * **`"use client"` boundary:** Required.
 */
export function RepeatableFieldList<T>({
  legend,
  description,
  items,
  onItemsChange,
  onAdd,
  onRemove,
  createItem,
  getKey,
  getRowErrors,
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
  const baseId = React.useId();
  const listRef = React.useRef<HTMLOListElement>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const internalKeys = useInternalKeys(items.length);
  const [pendingFocus, setPendingFocus] = React.useState<PendingFocus | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  React.useEffect(() => {
    // Wait until the parent has applied the change (it may be async).
    if (pendingFocus === null || items.length !== pendingFocus.length) return;
    const target =
      pendingFocus.index === null
        ? addRef.current
        : listRef.current?.children[pendingFocus.index]?.querySelector<HTMLElement>(FOCUSABLE);
    target?.focus();
    setPendingFocus(null);
  }, [pendingFocus, items]);

  const add = () => {
    const item = createItem();
    internalKeys.current = [...internalKeys.current, createRowId()];
    if (onAdd) onAdd(item);
    else onItemsChange?.([...items, item]);
    setPendingFocus({ index: items.length, length: items.length + 1 });
    setAnnouncement(`${Noun} ${items.length + 1} added`);
  };

  const removeAt = (index: number) => {
    const remaining = items.length - 1;
    internalKeys.current = internalKeys.current.filter((_, i) => i !== index);
    if (onRemove) onRemove(index);
    else onItemsChange?.(items.filter((_, i) => i !== index));
    setPendingFocus({
      index: remaining === 0 ? null : Math.min(index, remaining - 1),
      length: remaining,
    });
    setAnnouncement(
      `${Noun} ${index + 1} removed. ${remaining} ${remaining === 1 ? itemNoun : plural}.`,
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
      <ol ref={listRef} className="flex flex-col gap-2">
        {items.map((item, index) => {
          const key = getKey?.(item, index) ?? internalKeys.current[index];
          const detail = describeItem?.(item)?.trim();
          const errors: Record<string, string> = {};
          for (const [field, message] of Object.entries(getRowErrors?.(item, index) ?? {})) {
            if (message) errors[field] = message;
          }
          const errorId = (field: string) => `${baseId}-row${index}-${field}-error`;
          return (
            <li key={key} data-slot="repeatable-field-row" className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                {renderItem(item, {
                  index,
                  position: index + 1,
                  update: (nextItem) =>
                    onItemsChange?.(items.map((it, i) => (i === index ? nextItem : it))),
                  remove: () => removeAt(index),
                  errors,
                  errorProps: (field) => ({
                    "aria-invalid": errors[field] ? true : undefined,
                    "aria-describedby": errors[field] ? errorId(field) : undefined,
                  }),
                })}
                <div
                  data-slot="repeatable-field-row-errors"
                  aria-live="polite"
                  className="flex flex-col gap-0.5 text-sm text-destructive-text [&:not(:empty)]:mt-1.5"
                >
                  {Object.entries(errors).map(([field, message]) => (
                    <p key={field} id={errorId(field)}>
                      {message}
                    </p>
                  ))}
                </div>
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
