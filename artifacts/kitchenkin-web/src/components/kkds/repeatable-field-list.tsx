"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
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
  /** This row's name in labels: `getItemLabel`'s result, e.g. "ingredient 3". */
  label: string;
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
  /** Creates an empty row. It needs no id. Ignored when `addOptions` is set. */
  createItem: () => T;
  /**
   * Several Add buttons instead of one, e.g. "Add ingredient" and "Add
   * section". Each creates its own kind of row at the end of the list.
   */
  addOptions?: ReadonlyArray<RepeatableFieldAddOption<T>>;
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
  /**
   * A row's name in button labels and announcements. Default:
   * `${itemNoun} ${index + 1}` ("ingredient 3"). Set it when the list mixes
   * kinds of rows that are numbered separately ("section 1", "ingredient 3").
   * `items` is the list the row is in, which for a new row already holds it.
   */
  getItemLabel?: (item: T, index: number, items: readonly T[]) => string;
  /**
   * Where a moved row ended up, for the move announcement. Default:
   * `getItemLabel`. Add context the label leaves out, e.g.
   * "ingredient 2, in For the sauce".
   */
  describePosition?: (item: T, index: number, items: readonly T[]) => string;
  /** The count read after a removal: "3 ingredients". Default: counts every row with `itemNoun`. */
  describeCount?: (items: readonly T[]) => string;
  /** Whether a row's Remove button is enabled. Default: more than `minItems` rows. */
  canRemoveItem?: (item: T, index: number, items: readonly T[]) => boolean;
  /**
   * Adds Move up and Move down buttons to each row. Moves go through
   * `onItemsChange`, so it is required when this is set.
   */
  reorderable?: boolean;
  /** Add button text. Default: `Add ${itemNoun}`. */
  addLabel?: string;
  minItems?: number;
  maxItems?: number;
  /** Rendered above the rows, e.g. visual column headings (mark them `aria-hidden`). */
  header?: React.ReactNode;
  /** Extra classes for a row's `<li>`, e.g. space above section rows. */
  getRowClassName?: (item: T, index: number) => string | undefined;
  className?: string;
}

/** One Add button of a list with `addOptions`. */
export interface RepeatableFieldAddOption<T> {
  /** Button text, e.g. "Add section". */
  label: string;
  createItem: () => T;
  /** Icon before the label. Default: a plus. */
  icon?: React.ReactNode;
}

/** Focus request applied once `items` reflects the change. */
interface PendingFocus<T> {
  /** Row to focus, or `null` for the first Add button. */
  index: number | null;
  length: number;
  /** Selector for the control to focus in that row. Default: its first field. */
  selector?: string;
  /** The list before the change: wait until `items` is no longer this one. */
  before?: readonly T[];
}

const MOVE_SELECTOR = {
  up: '[data-slot="repeatable-field-move-up"]',
  down: '[data-slot="repeatable-field-move-down"]',
} as const;

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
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
 *   "Remove ingredient 3: flour". With `reorderable`, Move buttons are named
 *   the same way ("Move ingredient 3 up: flour"); at either end of the list
 *   they stay focusable but are marked disabled.
 * - Focus is managed: Add moves focus to the new row's first field; Remove
 *   moves it to the row that took its place (or the previous row, or the Add
 *   button), so keyboard users are never dropped to the top of the page.
 * - Changes are announced politely: "Ingredient 4 added",
 *   "Ingredient 2 removed. 3 ingredients.", "Moved flour up to ingredient 2."
 *   After a move, focus stays on the Move button of the row that moved.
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
  addOptions,
  getKey,
  getRowErrors,
  renderItem,
  itemNoun = "item",
  itemNounPlural,
  describeItem,
  getItemLabel = (_item, index) => `${itemNoun} ${index + 1}`,
  describePosition,
  describeCount,
  canRemoveItem,
  reorderable = false,
  addLabel,
  minItems = 0,
  maxItems = Infinity,
  header,
  getRowClassName,
  className,
}: RepeatableFieldListProps<T>) {
  const plural = itemNounPlural ?? `${itemNoun}s`;
  const countText =
    describeCount ??
    ((list: readonly T[]) => `${list.length} ${list.length === 1 ? itemNoun : plural}`);
  const positionText = describePosition ?? getItemLabel;
  const baseId = React.useId();
  const listRef = React.useRef<HTMLOListElement>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const internalKeys = useInternalKeys(items.length);
  const [pendingFocus, setPendingFocus] = React.useState<PendingFocus<T> | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  React.useEffect(() => {
    // Wait until the parent has applied the change (it may be async).
    if (pendingFocus === null || items.length !== pendingFocus.length) return;
    if (pendingFocus.before && items === pendingFocus.before) return;
    const row =
      pendingFocus.index === null ? null : listRef.current?.children[pendingFocus.index];
    const target =
      pendingFocus.index === null
        ? addRef.current
        : row?.querySelector<HTMLElement>(pendingFocus.selector ?? FOCUSABLE);
    target?.focus();
    setPendingFocus(null);
  }, [pendingFocus, items]);

  const add = (option?: RepeatableFieldAddOption<T>) => {
    const item = option ? option.createItem() : createItem();
    const next = [...items, item];
    internalKeys.current = [...internalKeys.current, createRowId()];
    if (onAdd) onAdd(item);
    else onItemsChange?.(next);
    setPendingFocus({ index: items.length, length: next.length });
    setAnnouncement(`${capitalize(getItemLabel(item, items.length, next))} added`);
  };

  const removeAt = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    const label = getItemLabel(items[index]!, index, items);
    internalKeys.current = internalKeys.current.filter((_, i) => i !== index);
    if (onRemove) onRemove(index);
    else onItemsChange?.(next);
    setPendingFocus({
      index: next.length === 0 ? null : Math.min(index, next.length - 1),
      length: next.length,
    });
    setAnnouncement(`${capitalize(label)} removed. ${countText(next)}.`);
  };

  const move = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (!onItemsChange || target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target]!, next[index]!];
    const keys = [...internalKeys.current];
    [keys[index], keys[target]] = [keys[target]!, keys[index]!];
    internalKeys.current = keys;
    const item = items[index]!;
    const detail = describeItem?.(item)?.trim();
    onItemsChange(next);
    setPendingFocus({
      index: target,
      length: next.length,
      selector: MOVE_SELECTOR[direction],
      before: items,
    });
    setAnnouncement(
      `Moved ${detail || getItemLabel(item, index, items)} ${direction} to ${positionText(item, target, next)}.`,
    );
  };

  const canAdd = items.length < maxItems;
  const canRemove = (item: T, index: number) =>
    canRemoveItem ? canRemoveItem(item, index, items) : items.length > minItems;
  const addButtons: ReadonlyArray<RepeatableFieldAddOption<T> | undefined> = addOptions?.length
    ? addOptions
    : [undefined];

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
          const label = getItemLabel(item, index, items);
          const suffix = detail ? `: ${detail}` : "";
          const errors: Record<string, string> = {};
          for (const [field, message] of Object.entries(getRowErrors?.(item, index) ?? {})) {
            if (message) errors[field] = message;
          }
          const errorId = (field: string) => `${baseId}-row${index}-${field}-error`;
          return (
            <li
              key={key}
              data-slot="repeatable-field-row"
              className={cn("flex items-start gap-2", getRowClassName?.(item, index))}
            >
              <div className="min-w-0 flex-1">
                {renderItem(item, {
                  index,
                  position: index + 1,
                  update: (nextItem) =>
                    onItemsChange?.(items.map((it, i) => (i === index ? nextItem : it))),
                  remove: () => removeAt(index),
                  label,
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
              {reorderable && (
                // Narrow (28px) but full-height targets: above WCAG 2.5.8's 24px minimum.
                <div className="flex shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="w-7"
                    data-slot="repeatable-field-move-up"
                    disabled={index === 0}
                    focusableWhenDisabled={true}
                    aria-label={`Move ${label} up${suffix}`}
                    onClick={() => move(index, "up")}
                  >
                    <ChevronUp aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="w-7"
                    data-slot="repeatable-field-move-down"
                    disabled={index === items.length - 1}
                    focusableWhenDisabled={true}
                    aria-label={`Move ${label} down${suffix}`}
                    onClick={() => move(index, "down")}
                  >
                    <ChevronDown aria-hidden="true" />
                  </Button>
                </div>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={!canRemove(item, index)}
                aria-label={`Remove ${label}${suffix}`}
                onClick={() => removeAt(index)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        {addButtons.map((option, i) => (
          <Button
            key={option?.label ?? "add"}
            ref={i === 0 ? addRef : undefined}
            type="button"
            variant="outline"
            className="w-fit"
            disabled={!canAdd}
            onClick={() => add(option)}
          >
            {option?.icon ?? <Plus aria-hidden="true" />}
            {option?.label ?? addLabel ?? `Add ${itemNoun}`}
          </Button>
        ))}
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </FieldSet>
  );
}
