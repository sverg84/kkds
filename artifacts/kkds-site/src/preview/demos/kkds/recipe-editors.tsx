"use client";

import * as React from "react";
import {
  Button,
  IngredientEditor,
  StepEditor,
  isIngredientSection,
  type IngredientEditorEntry,
  type RepeatableFieldRowErrors,
  type StepEditorItem,
} from "@sverg84/kkds-web";
import { DocBlock, Stack } from "../../parts";

const UNITS = ["g", "kg", "ml", "l", "tsp", "tbsp", "cup", "oz", "lb"];

function ingredientErrors(
  item: IngredientEditorEntry,
): RepeatableFieldRowErrors {
  if (isIngredientSection(item)) {
    return { title: item.title.trim() ? undefined : "Name this section." };
  }
  const amount = item.amount ?? item.quantity ?? "";
  return {
    name: item.name.trim() ? undefined : "Enter an ingredient name.",
    amount:
      amount && !/^[\d\s./-]+$/.test(amount)
        ? "Use a number or range, like 2, 1/2 or 2-3."
        : undefined,
  };
}

function stepErrors(step: StepEditorItem): RepeatableFieldRowErrors {
  return {
    instruction: step.instruction.trim() ? undefined : "Describe this step.",
  };
}

export function RecipeEditorsDemo() {
  // Rows carry no `id` — the shape a strict form schema expects.
  const [ingredients, setIngredients] = React.useState<IngredientEditorEntry[]>(
    [
      { amount: "400", unit: "g", name: "spaghetti", note: "" },
      { kind: "section", title: "For the sauce" },
      { amount: "a few", unit: "", name: "egg yolks", note: "" },
      {
        amount: "",
        unit: "",
        name: "black pepper",
        note: "to taste",
        optional: true,
      },
      { amount: "", unit: "", name: "" },
    ],
  );
  const [steps, setSteps] = React.useState<StepEditorItem[]>([
    { instruction: "Boil the pasta." },
    { instruction: "" },
  ]);
  const [validated, setValidated] = React.useState(false);

  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Add/remove row editors for recipe forms: IngredientEditor and StepEditor, built on RepeatableFieldList."
        whenToUse={["Recipe create and edit forms"]}
        whenNotToUse={[
          "Displaying a recipe — use IngredientList and RecipeSteps",
        ]}
        composition="Controlled. Rows need no id: the editors keep stable keys themselves, so strict form schemas work. With react-hook-form, wrap each editor in a Controller (value / onChange) and map fieldState.error into getRowErrors. RepeatableFieldList also takes getKey={(f) => f.id}, onAdd={append} and onRemove={remove} for useFieldArray. IngredientEditor keeps your amount property: pass quantityField='amount' for KitchenKin's DTOs (otherwise it is inferred from the rows), so new rows never switch to quantity. Opt in to more: sections (an Add section button and heading rows such as 'For the sauce'), withNote, withOptional, and reorderable (Move up / Move down, also on StepEditor). With sections, keep the editor rows in your form: toIngredientEditorEntries turns stored rows (each with a section) into editor rows, fromIngredientEditorEntries turns them back, and findEmptyIngredientSections finds headings with nothing under them."
        accessibility="Fieldset + legend; every input is named with its row ('Amount, ingredient 2', 'Title, section 1', 'Step 3'); sections and ingredients are numbered separately. Remove and Move buttons say what they act on ('Remove ingredient 2: egg yolks', 'Move ingredient 2 up: egg yolks'); at the ends of the list Move buttons stay focusable but are disabled. After a move, focus stays on the moved row's button and the new position is announced, with its section ('Moved egg yolks up to ingredient 1, in For the sauce'). Add focuses the new row; Remove focuses the next row, the previous row, or the Add button. Changes are announced politely. getRowErrors messages show under the row in a polite live region, and the field they belong to gets aria-invalid and aria-describedby."
        example={`<Controller
  name="ingredients"
  control={control}
  render={({ field, fieldState }) => (
    <IngredientEditor
      ingredients={field.value}
      onIngredientsChange={field.onChange}
      quantityField="amount"
      unitOptions={UNITS}
      sections
      withNote
      withOptional
      reorderable
      getRowErrors={(_, i) => ({
        amount: fieldState.error?.[i]?.amount?.message,
        name: fieldState.error?.[i]?.name?.message,
      })}
    />
  )}
/>`}
      />
      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Stack label="IngredientEditor">
          <div className="max-w-xl">
            <IngredientEditor
              ingredients={ingredients}
              onIngredientsChange={setIngredients}
              quantityField="amount"
              unitOptions={UNITS}
              sections
              withNote
              withOptional
              reorderable
              getRowErrors={validated ? ingredientErrors : undefined}
            />
          </div>
        </Stack>
        <Stack label="StepEditor">
          <div className="max-w-xl">
            <StepEditor
              steps={steps}
              onStepsChange={setSteps}
              reorderable
              getRowErrors={validated ? stepErrors : undefined}
            />
          </div>
        </Stack>
        <div className="flex gap-2">
          <Button type="button" onClick={() => setValidated(true)}>
            Check rows
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setValidated(false)}
          >
            Hide errors
          </Button>
        </div>
      </div>
    </div>
  );
}
