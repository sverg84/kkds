"use client";

import * as React from "react";
import {
  Button,
  IngredientEditor,
  StepEditor,
  type IngredientEditorItem,
  type RepeatableFieldRowErrors,
  type StepEditorItem,
} from "@sverg84/kkds-react";
import { DocBlock, Stack } from "../../parts";

const UNITS = ["g", "kg", "ml", "l", "tsp", "tbsp", "cup", "oz", "lb"];

function ingredientErrors(item: IngredientEditorItem): RepeatableFieldRowErrors {
  const amount = item.amount ?? item.quantity ?? "";
  return {
    name: item.name.trim() ? undefined : "Enter an ingredient name.",
    amount: amount && !/^[\d\s./]+$/.test(amount) ? "Use a number, like 2 or 1/2." : undefined,
  };
}

function stepErrors(step: StepEditorItem): RepeatableFieldRowErrors {
  return { instruction: step.instruction.trim() ? undefined : "Describe this step." };
}

export function RecipeEditorsDemo() {
  // Rows carry no `id` — the shape a strict form schema expects.
  const [ingredients, setIngredients] = React.useState<IngredientEditorItem[]>([
    { amount: "400", unit: "g", name: "spaghetti" },
    { amount: "a few", unit: "", name: "egg yolks" },
    { amount: "", unit: "", name: "" },
  ]);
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
        whenNotToUse={["Displaying a recipe — use IngredientList and RecipeSteps"]}
        composition="Controlled. Rows need no id: the editors keep stable keys themselves, so strict form schemas work. With react-hook-form, wrap each editor in a Controller (value / onChange) and map fieldState.error into getRowErrors. RepeatableFieldList also takes getKey={(f) => f.id}, onAdd={append} and onRemove={remove} for useFieldArray. IngredientEditor keeps your amount property: pass quantityField='amount' for KitchenKin's DTOs (otherwise it is inferred from the rows), so new rows never switch to quantity."
        accessibility="Fieldset + legend; every input is named with its row ('Amount, ingredient 2', 'Step 3'); remove buttons say what they remove ('Remove ingredient 2: egg yolks'). Add focuses the new row; Remove focuses the next row, the previous row, or the Add button. Changes are announced politely. getRowErrors messages show under the row in a polite live region, and the field they belong to gets aria-invalid and aria-describedby."
        example={`<Controller
  name="ingredients"
  control={control}
  render={({ field, fieldState }) => (
    <IngredientEditor
      ingredients={field.value}
      onIngredientsChange={field.onChange}
      quantityField="amount"
      unitOptions={UNITS}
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
              getRowErrors={validated ? ingredientErrors : undefined}
            />
          </div>
        </Stack>
        <Stack label="StepEditor">
          <div className="max-w-xl">
            <StepEditor
              steps={steps}
              onStepsChange={setSteps}
              getRowErrors={validated ? stepErrors : undefined}
            />
          </div>
        </Stack>
        <div className="flex gap-2">
          <Button type="button" onClick={() => setValidated(true)}>
            Check rows
          </Button>
          <Button type="button" variant="outline" onClick={() => setValidated(false)}>
            Hide errors
          </Button>
        </div>
      </div>
    </div>
  );
}
