"use client";

import * as React from "react";
import {
  IngredientEditor,
  StepEditor,
  toStepEditorItems,
  type IngredientEditorItem,
} from "@sverg84/kkds-react";
import { DocBlock, Stack } from "../../parts";

const UNITS = ["g", "kg", "ml", "l", "tsp", "tbsp", "cup", "oz", "lb"];

export function RecipeEditorsDemo() {
  const [ingredients, setIngredients] = React.useState<IngredientEditorItem[]>([
    { id: "a", amount: "400", unit: "g", name: "spaghetti" },
    { id: "b", amount: "4", unit: "", name: "egg yolks" },
  ]);
  const [steps, setSteps] = React.useState(() =>
    toStepEditorItems(["Boil the pasta.", "Fry the guanciale until crisp."]),
  );

  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Add/remove row editors for recipe forms: IngredientEditor and StepEditor, built on RepeatableFieldList."
        whenToUse={["Recipe create and edit forms"]}
        whenNotToUse={["Displaying a recipe — use IngredientList and RecipeSteps"]}
        composition="Controlled: hold rows in state with stable ids (createIngredientItem, toStepEditorItems). For other row types use RepeatableFieldList directly with renderItem."
        accessibility="Fieldset + legend; every input is named with its row ('Amount, ingredient 2', 'Step 3'); remove buttons say what they remove ('Remove ingredient 2: egg yolks'). Add focuses the new row; Remove focuses the next row, the previous row, or the Add button. Changes are announced politely."
        example={`<IngredientEditor
  ingredients={ingredients}
  onIngredientsChange={setIngredients}
  unitOptions={UNITS}
/>
<StepEditor steps={steps} onStepsChange={setSteps} />`}
      />
      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Stack label="IngredientEditor">
          <div className="max-w-xl">
            <IngredientEditor
              ingredients={ingredients}
              onIngredientsChange={setIngredients}
              unitOptions={UNITS}
            />
          </div>
        </Stack>
        <Stack label="StepEditor">
          <div className="max-w-xl">
            <StepEditor steps={steps} onStepsChange={setSteps} />
          </div>
        </Stack>
      </div>
    </div>
  );
}
