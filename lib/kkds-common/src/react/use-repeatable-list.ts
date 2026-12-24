import { useCallback, useRef, useState } from "react";
import { createRowId } from "../editors";
import { useAnnouncement, type Announcement } from "./use-announcement";

/** Error messages for one row, keyed by field name (e.g. `{ name: "Enter an ingredient." }`). */
export type RepeatableRowErrors = Partial<
  Record<string, string | null | undefined>
>;

/** One Add action of a list with several kinds of row. */
export interface RepeatableListAddOption<T> {
  /** Button text, e.g. "Add section". */
  label: string;
  createItem: () => T;
}

/**
 * Which control to focus once the list reflects a change: a row's first
 * field (after Add, or the row that took a removed row's place), the Move
 * button of a row that moved, or the first Add button (`index: null`, after
 * the last row is removed).
 */
export interface RepeatableListFocusRequest {
  index: number | null;
  target: "field" | "move-up" | "move-down";
}

export interface UseRepeatableListOptions<T> {
  items: readonly T[];
  /**
   * Called with the whole new list on add, remove, move, and `row.update`.
   * Optional when `onAdd` and `onRemove` are given; moves need it.
   */
  onItemsChange?: (items: T[]) => void;
  /** Called instead of `onItemsChange` when a row is added (react-hook-form `append`). */
  onAdd?: (item: T) => void;
  /** Called instead of `onItemsChange` when a row is removed (react-hook-form `remove`). */
  onRemove?: (index: number) => void;
  /** Creates an empty row. It needs no id. */
  createItem: () => T;
  /** Stable key per item. Without it (or when it returns `undefined`) the list keeps its own. */
  getKey?: (item: T, index: number) => string | undefined;
  getRowErrors?: (item: T, index: number) => RepeatableRowErrors | undefined;
  /** Singular noun for labels and announcements. Default: "item". */
  itemNoun?: string;
  /** Plural noun. Default: `${itemNoun}s`. */
  itemNounPlural?: string;
  /** Short description of an item for button labels: "Remove ingredient 3: flour". */
  describeItem?: (item: T) => string | undefined;
  /** A row's name in labels: default `${itemNoun} ${index + 1}`. */
  getItemLabel?: (item: T, index: number, items: readonly T[]) => string;
  /** Where a moved row ended up, for the announcement. Default: `getItemLabel`. */
  describePosition?: (item: T, index: number, items: readonly T[]) => string;
  /** The count read after a removal: "3 ingredients". */
  describeCount?: (items: readonly T[]) => string;
  /** Whether a row can be removed. Default: more than `minItems` rows. */
  canRemoveItem?: (item: T, index: number, items: readonly T[]) => boolean;
  minItems?: number;
  maxItems?: number;
}

export interface RepeatableListRow<T> {
  item: T;
  /** Zero-based position. */
  index: number;
  /** One-based position for labels. */
  position: number;
  /** Stable key for rendering. */
  key: string;
  /** This row's name: "ingredient 3". */
  label: string;
  /** This row's messages from `getRowErrors`, empty ones dropped. */
  errors: Record<string, string>;
  canRemove: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  /** "Remove ingredient 3: flour". */
  removeLabel: string;
  /** "Move ingredient 3 up: flour". */
  moveUpLabel: string;
  /** "Move ingredient 3 down: flour". */
  moveDownLabel: string;
  /** Replace this row's item. */
  update: (next: T) => void;
  remove: () => void;
  moveUp: () => void;
  moveDown: () => void;
}

export interface RepeatableList<T> {
  rows: RepeatableListRow<T>[];
  /** Adds a row at the end, from `option` or `createItem`. */
  add: (option?: RepeatableListAddOption<T>) => void;
  canAdd: boolean;
  /** Whether rows can be moved (needs `onItemsChange`). */
  canReorder: boolean;
  /** The latest change, for screen readers. */
  announcement: Announcement;
  /**
   * Set once the parent has applied a change that should move focus. Focus
   * the control it names, then call `focusHandled`.
   */
  focusRequest: RepeatableListFocusRequest | null;
  focusHandled: () => void;
}

interface PendingFocus<T> extends RepeatableListFocusRequest {
  length: number;
  /** The list before a move: wait until `items` is no longer this one. */
  before?: readonly T[];
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Stable keys for items that have none. Keys follow rows through the list's
 * own adds, removes and moves; outside changes that only grow or shrink the
 * list add or drop keys at the end.
 */
function useInternalKeys(length: number) {
  const keys = useRef<string[]>([]);
  /* oxlint-disable react/refs -- repeating this render gives the same keys */
  if (keys.current.length > length)
    keys.current = keys.current.slice(0, length);
  while (keys.current.length < length) keys.current.push(createRowId());
  /* oxlint-enable react/refs */
  return keys;
}

/**
 * The behaviour of a list of add / remove / move rows, without markup: row
 * keys and labels, what can be removed or moved, announcements ("Ingredient
 * 4 added", "Ingredient 2 removed. 3 ingredients.", "Moved flour up to
 * ingredient 2."), and where focus goes after each change. RepeatableFieldList
 * on web and on native render it.
 */
export function useRepeatableList<T>({
  items,
  onItemsChange,
  onAdd,
  onRemove,
  createItem,
  getKey,
  getRowErrors,
  itemNoun = "item",
  itemNounPlural,
  describeItem,
  getItemLabel = (_item, index) => `${itemNoun} ${index + 1}`,
  describePosition,
  describeCount,
  canRemoveItem,
  minItems = 0,
  maxItems = Infinity,
}: UseRepeatableListOptions<T>): RepeatableList<T> {
  const plural = itemNounPlural ?? `${itemNoun}s`;
  const countText =
    describeCount ??
    ((list: readonly T[]) =>
      `${list.length} ${list.length === 1 ? itemNoun : plural}`);
  const positionText = describePosition ?? getItemLabel;
  const internalKeys = useInternalKeys(items.length);
  const [pendingFocus, setPendingFocus] = useState<PendingFocus<T> | null>(
    null,
  );
  const [announcement, announce] = useAnnouncement();

  const add = (option?: RepeatableListAddOption<T>) => {
    const item = option ? option.createItem() : createItem();
    const next = [...items, item];
    // oxlint-disable-next-line react/immutability -- a ref, set in an event handler
    internalKeys.current = [...internalKeys.current, createRowId()];
    if (onAdd) onAdd(item);
    else onItemsChange?.(next);
    setPendingFocus({
      index: items.length,
      target: "field",
      length: next.length,
    });
    announce(`${capitalize(getItemLabel(item, items.length, next))} added`);
  };

  const removeAt = (index: number) => {
    const next = items.filter((_, i) => i !== index);
    const label = getItemLabel(items[index]!, index, items);
    // oxlint-disable-next-line react/immutability -- a ref, set in an event handler
    internalKeys.current = internalKeys.current.filter((_, i) => i !== index);
    if (onRemove) onRemove(index);
    else onItemsChange?.(next);
    setPendingFocus({
      index: next.length === 0 ? null : Math.min(index, next.length - 1),
      target: "field",
      length: next.length,
    });
    announce(`${capitalize(label)} removed. ${countText(next)}.`);
  };

  const move = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (!onItemsChange || target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target]!, next[index]!];
    const keys = [...internalKeys.current];
    [keys[index], keys[target]] = [keys[target]!, keys[index]!];
    // oxlint-disable-next-line react/immutability -- a ref, set in an event handler
    internalKeys.current = keys;
    const item = items[index]!;
    const detail = describeItem?.(item)?.trim();
    onItemsChange(next);
    setPendingFocus({
      index: target,
      target: direction === "up" ? "move-up" : "move-down",
      length: next.length,
      before: items,
    });
    announce(
      `Moved ${detail || getItemLabel(item, index, items)} ${direction} to ${positionText(item, target, next)}.`,
    );
  };

  // A request is ready once the parent has applied the change (it may be async).
  const ready =
    pendingFocus !== null &&
    items.length === pendingFocus.length &&
    !(pendingFocus.before && items === pendingFocus.before);
  const focusRequest: RepeatableListFocusRequest | null = ready
    ? { index: pendingFocus.index, target: pendingFocus.target }
    : null;
  const focusHandled = useCallback(() => setPendingFocus(null), []);

  const canReorder = Boolean(onItemsChange);
  const rows = items.map((item, index): RepeatableListRow<T> => {
    const label = getItemLabel(item, index, items);
    const detail = describeItem?.(item)?.trim();
    const suffix = detail ? `: ${detail}` : "";
    const errors: Record<string, string> = {};
    for (const [field, message] of Object.entries(
      getRowErrors?.(item, index) ?? {},
    )) {
      if (message) errors[field] = message;
    }
    return {
      item,
      index,
      position: index + 1,
      key: getKey?.(item, index) ?? internalKeys.current[index]!,
      label,
      errors,
      canRemove: canRemoveItem
        ? canRemoveItem(item, index, items)
        : items.length > minItems,
      canMoveUp: canReorder && index > 0,
      canMoveDown: canReorder && index < items.length - 1,
      removeLabel: `Remove ${label}${suffix}`,
      moveUpLabel: `Move ${label} up${suffix}`,
      moveDownLabel: `Move ${label} down${suffix}`,
      update: (nextItem) =>
        onItemsChange?.(items.map((it, i) => (i === index ? nextItem : it))),
      remove: () => removeAt(index),
      moveUp: () => move(index, "up"),
      moveDown: () => move(index, "down"),
    };
  });

  return {
    rows,
    add,
    canAdd: items.length < maxItems,
    canReorder,
    announcement,
    focusRequest,
    focusHandled,
  };
}
