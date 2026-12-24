"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import {
  useRepeatableList,
  type RepeatableListFocusRequest,
  type RepeatableRowErrors,
} from "@sverg84/kkds-common/react";
import { Button } from "../ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "../ui/field";
import { cn } from "../../lib/utils";

const FOCUSABLE =
  'input:not([type="hidden"]), textarea, select, button, [tabindex]:not([tabindex="-1"])';

/** Generates a stable id for a new row. */
export { createRowId } from "@sverg84/kkds-common";

/** Error messages for one row, keyed by field name (e.g. `{ name: "Enter an ingredient." }`). */
export type RepeatableFieldRowErrors = RepeatableRowErrors;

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
  getRowErrors?: (
    item: T,
    index: number,
  ) => RepeatableFieldRowErrors | undefined;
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

const FOCUS_SELECTOR: Record<RepeatableListFocusRequest["target"], string> = {
  field: FOCUSABLE,
  "move-up": '[data-slot="repeatable-field-move-up"]',
  "move-down": '[data-slot="repeatable-field-move-down"]',
};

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
  const list = useRepeatableList<T>({
    items,
    onItemsChange,
    onAdd,
    onRemove,
    createItem,
    getKey,
    getRowErrors,
    itemNoun,
    itemNounPlural,
    describeItem,
    getItemLabel,
    describePosition,
    describeCount,
    canRemoveItem,
    minItems,
    maxItems,
  });
  const baseId = React.useId();
  const listRef = React.useRef<HTMLOListElement>(null);
  const addRef = React.useRef<HTMLButtonElement>(null);
  const { focusRequest, focusHandled } = list;

  React.useEffect(() => {
    if (focusRequest === null) return;
    const target =
      focusRequest.index === null
        ? addRef.current
        : listRef.current?.children[
            focusRequest.index
          ]?.querySelector<HTMLElement>(FOCUS_SELECTOR[focusRequest.target]);
    target?.focus();
    focusHandled();
  }, [focusRequest, focusHandled]);

  const addButtons: ReadonlyArray<RepeatableFieldAddOption<T> | undefined> =
    addOptions?.length ? addOptions : [undefined];

  return (
    <FieldSet
      data-slot="repeatable-field-list"
      className={cn("gap-3", className)}
    >
      <FieldLegend variant="label" className="mb-0">
        {legend}
      </FieldLegend>
      {description && <FieldDescription>{description}</FieldDescription>}
      {header}
      <ol ref={listRef} className="flex flex-col gap-2">
        {list.rows.map((row) => {
          const { item, index, errors } = row;
          const errorId = (field: string) =>
            `${baseId}-row${index}-${field}-error`;
          return (
            <li
              key={row.key}
              data-slot="repeatable-field-row"
              className={cn(
                "flex items-start gap-2",
                getRowClassName?.(item, index),
              )}
            >
              <div className="min-w-0 flex-1">
                {renderItem(item, {
                  index,
                  position: row.position,
                  update: row.update,
                  remove: row.remove,
                  label: row.label,
                  errors,
                  errorProps: (field) => ({
                    "aria-invalid": errors[field] ? true : undefined,
                    "aria-describedby": errors[field]
                      ? errorId(field)
                      : undefined,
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
                    aria-label={row.moveUpLabel}
                    onClick={row.moveUp}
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
                    aria-label={row.moveDownLabel}
                    onClick={row.moveDown}
                  >
                    <ChevronDown aria-hidden="true" />
                  </Button>
                </div>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={!row.canRemove}
                aria-label={row.removeLabel}
                onClick={row.remove}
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
            disabled={!list.canAdd}
            onClick={() => list.add(option)}
          >
            {option?.icon ?? <Plus aria-hidden="true" />}
            {option?.label ?? addLabel ?? `Add ${itemNoun}`}
          </Button>
        ))}
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {list.announcement.text}
      </span>
    </FieldSet>
  );
}
