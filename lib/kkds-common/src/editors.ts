/**
 * Recipe editor rows: the data model behind IngredientEditor and StepEditor
 * on every platform. Pure functions; the web and native editors render them.
 */

import type { RecipeIngredient } from "./types/recipe";

/** Generates a stable id for a new row. */
export function createRowId(): string {
  const cryptoLike = (globalThis as { crypto?: { randomUUID?: () => string } })
    .crypto;
  return cryptoLike?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

// ─── Ingredient rows ──────────────────────────────────────────────────────────

/**
 * An ingredient row being edited. `id` is optional: rows without one get a
 * stable key from the editor, so form schemas that reject extra fields work.
 */
export type IngredientEditorItem = RecipeIngredient & {
  id?: string;
  kind?: undefined;
};

/**
 * A section heading row ("For the sauce"). The ingredient rows after it,
 * up to the next section row, belong to it.
 */
export interface IngredientSectionItem {
  kind: "section";
  /** Optional: rows without one get a stable key from the editor. */
  id?: string;
  title: string;
}

/** A row of `IngredientEditor`: an ingredient, or a section heading. */
export type IngredientEditorEntry =
  | IngredientEditorItem
  | IngredientSectionItem;

/** True for a section heading row. */
export function isIngredientSection(
  entry: IngredientEditorEntry,
): entry is IngredientSectionItem {
  return entry.kind === "section";
}

/**
 * Turns stored ingredients (each with an optional `section`) into editor
 * rows: a section row before each run of rows that share a section. The
 * ingredient rows keep every other field; `section` is left off, since the
 * section row now carries it.
 */
export function toIngredientEditorEntries(
  ingredients: readonly RecipeIngredient[],
): IngredientEditorEntry[] {
  const entries: IngredientEditorEntry[] = [];
  let current: string | null = null;
  for (const { section, ...ingredient } of ingredients) {
    const title = section?.trim() || null;
    if (title !== null && title !== current) {
      entries.push({ kind: "section", title });
    }
    current = title;
    entries.push(ingredient);
  }
  return entries;
}

/**
 * Turns editor rows back into ingredients for storage: each ingredient gets
 * the title of the section row above it as `section` (`null` before the
 * first one), and section rows are dropped. Check for empty sections first
 * (see `findEmptyIngredientSections`): their titles would be lost.
 */
export function fromIngredientEditorEntries(
  entries: readonly IngredientEditorEntry[],
): (IngredientEditorItem & { section: string | null })[] {
  const ingredients: (IngredientEditorItem & { section: string | null })[] = [];
  let section: string | null = null;
  for (const entry of entries) {
    if (isIngredientSection(entry)) {
      section = entry.title.trim() || null;
    } else {
      ingredients.push({ ...entry, section });
    }
  }
  return ingredients;
}

/** Indexes of section rows with no ingredient row after them (before the next section). */
export function findEmptyIngredientSections(
  entries: readonly IngredientEditorEntry[],
): number[] {
  const empty: number[] = [];
  entries.forEach((entry, index) => {
    if (!isIngredientSection(entry)) return;
    const next = entries[index + 1];
    if (!next || isIngredientSection(next)) empty.push(index);
  });
  return empty;
}

/** Which property holds an ingredient's amount: `quantity` (KKDS) or `amount` (KitchenKin). */
export type IngredientQuantityField = "quantity" | "amount";

/**
 * The quantity field a list of rows uses: `amount` if any row has an
 * `amount`, otherwise `quantity`.
 */
export function inferIngredientQuantityField(
  ingredients: readonly IngredientEditorEntry[],
): IngredientQuantityField {
  return ingredients.some(
    (item) => !isIngredientSection(item) && item.amount !== undefined,
  )
    ? "amount"
    : "quantity";
}

/**
 * An empty ingredient row with a fresh id, using `quantityField` for its
 * amount (default `quantity`). The editors themselves add rows without an id.
 */
export function createIngredientItem(
  quantityField: IngredientQuantityField = "quantity",
): IngredientEditorItem {
  return { id: createRowId(), name: "", [quantityField]: "", unit: "" };
}

/** 1-based number of the ingredient or section at `index`, counting only its own kind. */
export function ingredientEntryPosition(
  entries: readonly IngredientEditorEntry[],
  index: number,
): number {
  const section = isIngredientSection(entries[index]!);
  let count = 0;
  for (let i = 0; i <= index; i++) {
    if (isIngredientSection(entries[i]!) === section) count++;
  }
  return count;
}

/** Title of the section row above `index`, if any. */
export function ingredientSectionAbove(
  entries: readonly IngredientEditorEntry[],
  index: number,
): string | null {
  for (let i = index - 1; i >= 0; i--) {
    const entry = entries[i]!;
    if (isIngredientSection(entry)) return entry.title.trim() || null;
  }
  return null;
}

/** A row's name in labels and announcements: "ingredient 3", "section 1". */
export function ingredientEntryLabel(
  entry: IngredientEditorEntry,
  index: number,
  entries: readonly IngredientEditorEntry[],
): string {
  const kind = isIngredientSection(entry) ? "section" : "ingredient";
  return `${kind} ${ingredientEntryPosition(entries, index)}`;
}

/**
 * Where a moved row ended up, for the move announcement:
 * "ingredient 2, in For the sauce", "ingredient 1, before the first section".
 */
export function describeIngredientEntryPosition(
  entry: IngredientEditorEntry,
  index: number,
  entries: readonly IngredientEditorEntry[],
): string {
  const label = ingredientEntryLabel(entry, index, entries);
  if (isIngredientSection(entry)) return label;
  const section = ingredientSectionAbove(entries, index);
  if (section) return `${label}, in ${section}`;
  return entries.some(isIngredientSection)
    ? `${label}, before the first section`
    : label;
}

/** "3 ingredients": counts ingredient rows only. */
export function describeIngredientCount(
  entries: readonly IngredientEditorEntry[],
): string {
  const count = entries.filter((item) => !isIngredientSection(item)).length;
  return `${count} ${count === 1 ? "ingredient" : "ingredients"}`;
}

// ─── Step rows ────────────────────────────────────────────────────────────────

export interface StepEditorItem {
  /** Optional: rows without one get a stable key from the editor. */
  id?: string;
  instruction: string;
}

/** Wraps plain instruction strings (KitchenKin's `instructions`) as editor rows. */
export function toStepEditorItems(
  instructions: readonly string[],
): StepEditorItem[] {
  return instructions.map((instruction) => ({
    id: createRowId(),
    instruction,
  }));
}

/** A step's text for button labels: the first 40 characters. */
export function describeStep(item: StepEditorItem): string {
  return item.instruction.length > 40
    ? `${item.instruction.slice(0, 40)}…`
    : item.instruction;
}
