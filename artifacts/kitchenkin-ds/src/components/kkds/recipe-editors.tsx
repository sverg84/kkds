"use client";

import * as React from "react";
import type { RecipeIngredient } from "@sverg84/kkds-common";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { createRowId, RepeatableFieldList } from "./repeatable-field-list";

// ─── IngredientEditor ─────────────────────────────────────────────────────────

/** An ingredient row being edited. `id` is required so rows keep focus and identity. */
export type IngredientEditorItem = RecipeIngredient & { id: string };

export interface IngredientEditorProps {
  ingredients: readonly IngredientEditorItem[];
  onIngredientsChange: (ingredients: IngredientEditorItem[]) => void;
  /** Legend. Default: "Ingredients". */
  legend?: string;
  description?: React.ReactNode;
  /** Suggested units, offered as autocomplete on the Unit field. */
  unitOptions?: readonly string[];
  minItems?: number;
  className?: string;
}

/** An empty ingredient row with a fresh id. */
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
 * **Accessibility:** Visible column headings are decorative; every input has
 * its own name ("Amount, ingredient 2"), remove buttons say which ingredient
 * they remove, and focus/announcements follow `RepeatableFieldList`.
 */
export function IngredientEditor({
  ingredients,
  onIngredientsChange,
  legend = "Ingredients",
  description,
  unitOptions,
  minItems = 1,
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
        createItem={createIngredientItem}
        getKey={(item) => item.id}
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
          return (
            <div className={grid}>
              <Input
                aria-label={`Amount, ingredient ${row.position}`}
                inputMode="decimal"
                value={item[quantityKey] ?? ""}
                onChange={(e) => row.update({ ...item, [quantityKey]: e.target.value })}
              />
              <Input
                aria-label={`Unit, ingredient ${row.position}`}
                list={unitOptions ? unitListId : undefined}
                value={item.unit ?? ""}
                onChange={(e) => row.update({ ...item, unit: e.target.value })}
              />
              <Input
                aria-label={`Name, ingredient ${row.position}`}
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
  id: string;
  instruction: string;
}

export interface StepEditorProps {
  steps: readonly StepEditorItem[];
  onStepsChange: (steps: StepEditorItem[]) => void;
  /** Legend. Default: "Instructions". */
  legend?: string;
  description?: React.ReactNode;
  minItems?: number;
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
 * announcements follow `RepeatableFieldList`.
 */
export function StepEditor({
  steps,
  onStepsChange,
  legend = "Instructions",
  description,
  minItems = 1,
  className,
}: StepEditorProps) {
  return (
    <RepeatableFieldList
      legend={legend}
      description={description}
      items={steps}
      onItemsChange={onStepsChange}
      createItem={() => ({ id: createRowId(), instruction: "" })}
      getKey={(item) => item.id}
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
            value={item.instruction}
            onChange={(e) => row.update({ ...item, instruction: e.target.value })}
          />
        </div>
      )}
    />
  );
}
