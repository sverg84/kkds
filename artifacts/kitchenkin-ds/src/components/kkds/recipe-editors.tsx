"use client";

import * as React from "react";
import type { RecipeIngredient } from "@sverg84/kkds-common";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import {
  createRowId,
  RepeatableFieldList,
  type RepeatableFieldRowErrors,
} from "./repeatable-field-list";

// ─── IngredientEditor ─────────────────────────────────────────────────────────

/**
 * An ingredient row being edited. `id` is optional: rows without one get a
 * stable key from the editor, so form schemas that reject extra fields work.
 */
export type IngredientEditorItem = RecipeIngredient & { id?: string };

export interface IngredientEditorProps {
  ingredients: readonly IngredientEditorItem[];
  onIngredientsChange: (ingredients: IngredientEditorItem[]) => void;
  /** Legend. Default: "Ingredients". */
  legend?: string;
  description?: React.ReactNode;
  /** Suggested units, offered as autocomplete on the Unit field. */
  unitOptions?: readonly string[];
  minItems?: number;
  /**
   * Stable key per row. Default: the row's `id` when it has one, otherwise a
   * key the editor keeps for you.
   */
  getKey?: (item: IngredientEditorItem, index: number) => string | undefined;
  /**
   * Validation messages for a row, keyed by field: `quantity` (or `amount`),
   * `unit`, `name`. Shown under the row and linked to the field with
   * `aria-invalid` + `aria-describedby`. Messages under other keys are shown
   * but not linked to a field.
   */
  getRowErrors?: (
    item: IngredientEditorItem,
    index: number,
  ) => RepeatableFieldRowErrors | undefined;
  className?: string;
}

/** An empty ingredient row with a fresh id. The editors themselves add rows without one. */
export function createIngredientItem(): IngredientEditorItem {
  return { id: createRowId(), name: "", quantity: "", unit: "" };
}

/**
 * IngredientEditor
 *
 * Amount / unit / name rows on top of `RepeatableFieldList`, for recipe
 * create and edit forms. Reads and writes `amount` when a row already uses
 * it (KitchenKin's field name), otherwise `quantity`.
 *
 * **Forms:** Rows need no `id`. With react-hook-form, wrap it in a
 * `Controller` — `ingredients={field.value}`,
 * `onIngredientsChange={field.onChange}` — and map `fieldState.error` into
 * `getRowErrors`.
 *
 * **Accessibility:** Visible column headings are decorative; every input has
 * its own name ("Amount, ingredient 2"), remove buttons say which ingredient
 * they remove, and focus/announcements follow `RepeatableFieldList`. Row
 * errors are announced politely and linked to the field they describe.
 *
 * **`"use client"` boundary:** Required.
 */
export function IngredientEditor({
  ingredients,
  onIngredientsChange,
  legend = "Ingredients",
  description,
  unitOptions,
  minItems = 1,
  getKey = (item) => item.id,
  getRowErrors,
  className,
}: IngredientEditorProps) {
  const unitListId = React.useId();
  const grid = "grid grid-cols-[4.5rem_5.5rem_minmax(0,1fr)] gap-2";

  return (
    <>
      <RepeatableFieldList
        legend={legend}
        description={description}
        items={ingredients}
        onItemsChange={onIngredientsChange}
        createItem={() => ({ name: "", quantity: "", unit: "" })}
        getKey={getKey}
        getRowErrors={getRowErrors}
        itemNoun="ingredient"
        describeItem={(item) => item.name}
        minItems={minItems}
        className={className}
        header={
          <div
            aria-hidden="true"
            className={`${grid} pr-11 text-xs font-medium text-muted-foreground`}
          >
            <span>Amount</span>
            <span>Unit</span>
            <span>Ingredient</span>
          </div>
        }
        renderItem={(item, row) => {
          const quantityKey = item.amount !== undefined ? "amount" : "quantity";
          // Errors may use either name, whichever the row currently uses.
          const quantityErrorKey = row.errors[quantityKey]
            ? quantityKey
            : row.errors.amount
              ? "amount"
              : "quantity";
          return (
            <div className={grid}>
              <Input
                aria-label={`Amount, ingredient ${row.position}`}
                inputMode="decimal"
                {...row.errorProps(quantityErrorKey)}
                value={item[quantityKey] ?? ""}
                onChange={(e) => row.update({ ...item, [quantityKey]: e.target.value })}
              />
              <Input
                aria-label={`Unit, ingredient ${row.position}`}
                list={unitOptions ? unitListId : undefined}
                {...row.errorProps("unit")}
                value={item.unit ?? ""}
                onChange={(e) => row.update({ ...item, unit: e.target.value })}
              />
              <Input
                aria-label={`Name, ingredient ${row.position}`}
                {...row.errorProps("name")}
                value={item.name}
                onChange={(e) => row.update({ ...item, name: e.target.value })}
              />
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
    </>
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
 * Numbered instruction rows on top of `RepeatableFieldList`.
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
