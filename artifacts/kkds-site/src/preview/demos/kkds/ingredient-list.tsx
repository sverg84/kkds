"use client";

import * as React from "react";
import { IngredientList, ServingsStepper, type RecipeIngredient } from "@sverg84/kkds-react";
import { DocBlock, Stack } from "../../parts";

const BASE_SERVINGS = 4;
const INGREDIENTS: RecipeIngredient[] = [
  { id: "1", amount: "400", unit: "g", name: "spaghetti" },
  { id: "2", amount: "150", unit: "g", name: "guanciale", note: "cut into strips" },
  { id: "3", amount: "4", name: "egg yolks" },
  { id: "4", amount: "1/2", unit: "cup", name: "Pecorino Romano", note: "finely grated" },
  { id: "5", amount: "1 1/2", unit: "tsp", name: "black pepper" },
  { quantity: "a pinch", name: "salt" },
];

function ScaledDemo() {
  const [servings, setServings] = React.useState(BASE_SERVINGS);
  return (
    <div className="space-y-4">
      <ServingsStepper value={servings} onValueChange={setServings} min={1} max={24} />
      <IngredientList
        title="Ingredients"
        ingredients={INGREDIENTS}
        scale={servings / BASE_SERVINGS}
        checkable
      />
    </div>
  );
}

export function IngredientListDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="A recipe's ingredients with amount, unit, name, and note. Scales for servings (paired with ServingsStepper) and offers a checkable cooking mode."
        whenToUse={["Recipe detail pages", "Cooking mode / printable views"]}
        whenNotToUse={["Editing ingredients — use IngredientEditor"]}
        composition="Pass scale={servings / recipe.servings}. Fractions such as 1/2 and 2 1/2 scale to cook-friendly fractions; text like 'a pinch' is left alone. Accepts quantity or amount (KitchenKin's field)."
        accessibility="A list inside a section labelled by its heading. Checkable rows are labels wrapping a Checkbox, so the ingredient text names the checkbox and the whole row is clickable. ServingsStepper announces '6 servings' after button presses."
        example={`<ServingsStepper value={servings} onValueChange={setServings} />
<IngredientList
  title="Ingredients"
  ingredients={recipe.ingredients}
  scale={servings / recipe.servings}
  checkable
/>`}
      />
      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Stack label="Scaled + checkable">
          <div className="max-w-md">
            <ScaledDemo />
          </div>
        </Stack>
      </div>
    </div>
  );
}
