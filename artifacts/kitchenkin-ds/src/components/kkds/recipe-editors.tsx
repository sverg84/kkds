"use client";

import * as React from "react";
import { Heading } from "lucide-react";
import type { RecipeIngredient } from "@sverg84/kkds-common";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import {
  createRowId,
  RepeatableFieldList,
  type RepeatableFieldAddOption,
  type RepeatableFieldRowErrors,
} from "./repeatable-field-list";

// ─── IngredientEditor ─────────────────────────────────────────────────────────

/**
 * An ingredient row being edited. `id` is optional: rows without one get a
 * stable key from the editor, so form schemas that reject extra fields work.
 */
export type IngredientEditorItem = RecipeIngredient & { id?: string; kind?: undefined };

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
export type IngredientEditorEntry = IngredientEditorItem | IngredientSectionItem;

/** True for a section heading row. */
export function isIngredientSection(entry: IngredientEditorEntry): entry is IngredientSectionItem {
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
export function findEmptyIngredientSections(entries: readonly IngredientEditorEntry[]): number[] {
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
  return ingredients.some((item) => !isIngredientSection(item) && item.amount !== undefined)
    ? "amount"
    : "quantity";
}

/**
 * Props of `IngredientEditor`. `T` is the row type: `IngredientEditorItem`
 * for plain ingredient lists, `IngredientEditorEntry` for lists that may hold
 * section rows. It is inferred from `ingredients`.
 */
export interface IngredientEditorProps<
  T extends IngredientEditorEntry = IngredientEditorItem,
> {
  /**
   * The rows: ingredients and, with `sections`, section headings. Convert
   * stored ingredients with `toIngredientEditorEntries`, and back with
   * `fromIngredientEditorEntries`.
   */
  ingredients: readonly T[];
  /** Called with every row after each change. */
  onIngredientsChange: (ingredients: T[]) => void;
  /** Legend. Default: "Ingredients". */
  legend?: string;
  description?: React.ReactNode;
  /** Suggested units, offered as autocomplete on the Unit field. */
  unitOptions?: readonly string[];
  /** Fewest ingredient rows (section rows don't count). Default: 1. */
  minItems?: number;
  /**
   * Property that holds each row's amount, for reading, writing, and new rows.
   * Set it when your data uses `amount` (KitchenKin's DTOs) and the list can
   * start empty. Default: inferred from the rows — `amount` if any row has
   * one, otherwise `quantity`.
   */
  quantityField?: IngredientQuantityField;
  /**
   * Adds an "Add section" button, for headings like "For the sauce". Needs
   * rows typed `IngredientEditorEntry`, since the list can then hold section rows.
   */
  sections?: IngredientSectionItem extends T ? boolean : false;
  /** Adds a Note field to each ingredient ("finely chopped", "to taste"). */
  withNote?: boolean;
  /** Adds an "Optional" checkbox to each ingredient. */
  withOptional?: boolean;
  /** Adds Move up and Move down buttons to each row. */
  reorderable?: boolean;
  /**
   * Stable key per row. Default: the row's `id` when it has one, otherwise a
   * key the editor keeps for you.
   */
  getKey?: (item: T, index: number) => string | undefined;
  /**
   * Validation messages for a row, keyed by field. Ingredient rows:
   * `quantity` (or `amount`), `unit`, `name`, `note`. Section rows: `title`.
   * Shown under the row and linked to the field with `aria-invalid` +
   * `aria-describedby`. Messages under other keys are shown but not linked
   * to a field.
   */
  getRowErrors?: (item: T, index: number) => RepeatableFieldRowErrors | undefined;
  className?: string;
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
function positionOfKind(entries: readonly IngredientEditorEntry[], index: number): number {
  const section = isIngredientSection(entries[index]!);
  let count = 0;
  for (let i = 0; i <= index; i++) {
    if (isIngredientSection(entries[i]!) === section) count++;
  }
  return count;
}

/** Title of the section row above `index`, if any. */
function sectionAbove(entries: readonly IngredientEditorEntry[], index: number): string | null {
  for (let i = index - 1; i >= 0; i--) {
    const entry = entries[i]!;
    if (isIngredientSection(entry)) return entry.title.trim() || null;
  }
  return null;
}

/**
 * IngredientEditor
 *
 * Amount / unit / name rows on top of `RepeatableFieldList`, for recipe
 * create and edit forms. Rows keep the amount property your data uses:
 * pass `quantityField="amount"` for KitchenKin's DTOs, or let the editor
 * infer it from the existing rows. New rows are created with the same field,
 * so a list never mixes `quantity` and `amount`.
 *
 * Opt in to more per recipe: `sections` (heading rows such as "For the
 * sauce"), `withNote`, `withOptional`, and `reorderable`. Ingredients are
 * numbered on their own ("Amount, ingredient 3"), whatever sections sit
 * between them.
 *
 * **Forms:** Rows need no `id`. With react-hook-form, wrap it in a
 * `Controller` — `ingredients={field.value}`,
 * `onIngredientsChange={field.onChange}` — and map `fieldState.error` into
 * `getRowErrors`. With sections, keep the editor rows in the form and convert
 * with `fromIngredientEditorEntries` on submit.
 *
 * **Accessibility:** Visible column headings are decorative; every input has
 * its own name ("Amount, ingredient 2", "Title, section 1"), remove and move
 * buttons say which row they act on, and focus/announcements follow
 * `RepeatableFieldList`. Move announcements name the section a row lands in.
 * Row errors are announced politely and linked to the field they describe.
 *
 * **`"use client"` boundary:** Required.
 */
export function IngredientEditor<T extends IngredientEditorEntry = IngredientEditorItem>({
  ingredients,
  onIngredientsChange,
  legend = "Ingredients",
  description,
  unitOptions,
  minItems = 1,
  quantityField,
  sections = false,
  withNote = false,
  withOptional = false,
  reorderable = false,
  getKey = (item) => item.id,
  getRowErrors,
  className,
}: IngredientEditorProps<T>) {
  const unitListId = React.useId();
  const listField = quantityField ?? inferIngredientQuantityField(ingredients);
  const otherField: IngredientQuantityField =
    listField === "amount" ? "quantity" : "amount";
  // Narrow editors (phones) put the name on its own line under amount and
  // unit; from 28rem of editor width all three share a line. Inputs are 16px
  // below the `md` viewport (14px from it), and the "Amount" placeholder only
  // fits a 4.5rem column at 14px, so the amount column is 5.5rem unless both
  // the viewport and the editor are `md` wide.
  const columns =
    "grid-cols-[5.5rem_minmax(0,1fr)] gap-2 @md/ingredients:grid-cols-[5.5rem_5.5rem_minmax(0,1fr)] md:@md/ingredients:grid-cols-[4.5rem_5.5rem_minmax(0,1fr)]";
  const grid = `grid ${columns}`;
  const ingredientCount = ingredients.filter((item) => !isIngredientSection(item)).length;

  // `T` admits both kinds of row whenever these are created: section rows
  // only with `sections`, which the props allow only when `T` includes them.
  const createIngredient = () => ({ name: "", [listField]: "", unit: "" }) as unknown as T;
  const addOptions: RepeatableFieldAddOption<T>[] | undefined = sections
    ? [
        { label: "Add ingredient", createItem: createIngredient },
        {
          label: "Add section",
          createItem: () => ({ kind: "section", title: "" }) as T,
          icon: <Heading aria-hidden="true" />,
        },
      ]
    : undefined;

  const labelOf = (entry: IngredientEditorEntry, index: number, list: readonly IngredientEditorEntry[]) =>
    `${isIngredientSection(entry) ? "section" : "ingredient"} ${positionOfKind(list, index)}`;

  return (
    <div data-slot="ingredient-editor" className="@container/ingredients">
      <RepeatableFieldList<T>
        legend={legend}
        description={description}
        items={ingredients}
        onItemsChange={(next) => onIngredientsChange(next)}
        createItem={createIngredient}
        addOptions={addOptions}
        getKey={getKey}
        getRowErrors={getRowErrors}
        itemNoun="ingredient"
        describeItem={(item) => (isIngredientSection(item) ? item.title : item.name)}
        getItemLabel={labelOf}
        describePosition={(entry, index, list) => {
          const label = labelOf(entry, index, list);
          if (isIngredientSection(entry)) return label;
          const section = sectionAbove(list, index);
          if (section) return `${label}, in ${section}`;
          return list.some(isIngredientSection) ? `${label}, before the first section` : label;
        }}
        describeCount={(list) => {
          const count = list.filter((item) => !isIngredientSection(item)).length;
          return `${count} ${count === 1 ? "ingredient" : "ingredients"}`;
        }}
        canRemoveItem={(item) => isIngredientSection(item) || ingredientCount > minItems}
        reorderable={reorderable}
        minItems={minItems}
        className={className}
        // Space above a section (not the first row) sets its group apart.
        getRowClassName={(item, index) =>
          isIngredientSection(item) && index > 0 ? "mt-4" : undefined
        }
        header={
          <div
            aria-hidden="true"
            className={`hidden ${columns} @md/ingredients:grid ${reorderable ? "pr-[6.75rem]" : "pr-11"} text-xs font-medium text-muted-foreground`}
          >
            <span>Amount</span>
            <span>Unit</span>
            <span>Ingredient</span>
          </div>
        }
        renderItem={(item, row) => {
          if (isIngredientSection(item)) {
            return (
              <Input
                aria-label={`Title, ${row.label}`}
                placeholder="For the sauce"
                className="bg-muted/50 font-semibold"
                {...row.errorProps("title")}
                value={item.title}
                onChange={(e) => row.update({ ...item, title: e.target.value } as T)}
              />
            );
          }
          // Write the list's field. Read it, falling back to the other name for
          // rows that arrived with it; editing such a row moves the value over.
          const value = item[listField] ?? item[otherField] ?? "";
          const quantityErrorKey = row.errors[listField] ? listField : otherField;
          const twoLines = withNote || withOptional;
          return (
            <div
              className={
                // Two-line rows get a divider, so each note reads with its ingredient.
                twoLines ? "flex flex-col gap-2 border-b border-border/60 pb-2" : "flex flex-col gap-2"
              }
            >
              <div className={grid}>
                <Input
                  aria-label={`Amount, ${row.label}`}
                  placeholder="Amount"
                  inputMode="decimal"
                  {...row.errorProps(quantityErrorKey)}
                  value={value}
                  onChange={(e) => {
                    const { [otherField]: _legacy, ...rest } = item;
                    row.update({ ...rest, [listField]: e.target.value } as unknown as T);
                  }}
                />
                <Input
                  aria-label={`Unit, ${row.label}`}
                  placeholder="Unit"
                  list={unitOptions ? unitListId : undefined}
                  {...row.errorProps("unit")}
                  value={item.unit ?? ""}
                  onChange={(e) => row.update({ ...item, unit: e.target.value } as T)}
                />
                <Input
                  aria-label={`Name, ${row.label}`}
                  // Placeholders stand in for the column headings hidden on narrow editors.
                  placeholder="Ingredient"
                  className="col-span-2 @md/ingredients:col-span-1"
                  {...row.errorProps("name")}
                  value={item.name}
                  onChange={(e) => row.update({ ...item, name: e.target.value } as T)}
                />
              </div>
              {twoLines && (
                // Narrow editors give the note the whole line and put Optional
                // under it; from 28rem they share a line.
                <div className="flex flex-col items-start gap-2 @md/ingredients:flex-row @md/ingredients:items-center @md/ingredients:gap-3">
                  {withNote && (
                    <Input
                      aria-label={`Note, ${row.label}`}
                      placeholder="Note, e.g. chopped"
                      className="min-w-0 @md/ingredients:flex-1"
                      {...row.errorProps("note")}
                      value={item.note ?? ""}
                      onChange={(e) => row.update({ ...item, note: e.target.value } as T)}
                    />
                  )}
                  {withOptional && (
                    <label className="flex min-h-6 shrink-0 cursor-pointer items-center gap-2 text-sm">
                      <Checkbox
                        aria-label={`Optional, ${row.label}`}
                        checked={item.optional ?? false}
                        onCheckedChange={(checked) => row.update({ ...item, optional: checked } as T)}
                      />
                      <span aria-hidden="true">Optional</span>
                    </label>
                  )}
                </div>
              )}
            </div>
          );
        }}
      />
      {unitOptions && (
        <datalist id={unitListId}>
          {unitOptions.map((unit) => (
            <option key={unit} value={unit} />
          ))}
        </datalist>
      )}
    </div>
  );
}

// ─── StepEditor ───────────────────────────────────────────────────────────────

export interface StepEditorItem {
  /** Optional: rows without one get a stable key from the editor. */
  id?: string;
  instruction: string;
}

export interface StepEditorProps {
  steps: readonly StepEditorItem[];
  onStepsChange: (steps: StepEditorItem[]) => void;
  /** Legend. Default: "Instructions". */
  legend?: string;
  description?: React.ReactNode;
  minItems?: number;
  /** Adds Move up and Move down buttons to each step. */
  reorderable?: boolean;
  /** Stable key per row. Default: the row's `id`, otherwise an editor-kept key. */
  getKey?: (item: StepEditorItem, index: number) => string | undefined;
  /**
   * Validation messages for a row, keyed by field (`instruction`). Shown under
   * the row and linked to its textarea.
   */
  getRowErrors?: (item: StepEditorItem, index: number) => RepeatableFieldRowErrors | undefined;
  className?: string;
}

/** Wraps plain instruction strings (KitchenKin's `instructions`) as editor rows. */
export function toStepEditorItems(instructions: readonly string[]): StepEditorItem[] {
  return instructions.map((instruction) => ({ id: createRowId(), instruction }));
}

/**
 * StepEditor
 *
 * Numbered instruction rows on top of `RepeatableFieldList`. Set
 * `reorderable` to let cooks move steps up and down.
 *
 * **Accessibility:** Each textarea is named "Step 3" (the visible number is
 * decorative); remove buttons include the start of the step text; focus and
 * announcements follow `RepeatableFieldList`; row errors are linked to the
 * textarea and announced politely.
 *
 * **Forms:** Rows need no `id` — `{ instruction }` is enough. See
 * `IngredientEditor` for the react-hook-form `Controller` pattern.
 *
 * **`"use client"` boundary:** Required.
 */
export function StepEditor({
  steps,
  onStepsChange,
  legend = "Instructions",
  description,
  minItems = 1,
  reorderable = false,
  getKey = (item) => item.id,
  getRowErrors,
  className,
}: StepEditorProps) {
  return (
    <RepeatableFieldList
      legend={legend}
      description={description}
      items={steps}
      onItemsChange={onStepsChange}
      createItem={() => ({ instruction: "" })}
      getKey={getKey}
      getRowErrors={getRowErrors}
      itemNoun="step"
      describeItem={(item) =>
        item.instruction.length > 40
          ? `${item.instruction.slice(0, 40)}…`
          : item.instruction
      }
      minItems={minItems}
      reorderable={reorderable}
      className={className}
      renderItem={(item, row) => (
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
          >
            {row.position}
          </span>
          <Textarea
            aria-label={`Step ${row.position}`}
            {...row.errorProps("instruction")}
            value={item.instruction}
            onChange={(e) => row.update({ ...item, instruction: e.target.value })}
          />
        </div>
      )}
    />
  );
}
