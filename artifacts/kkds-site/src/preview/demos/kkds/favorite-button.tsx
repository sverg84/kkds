"use client";

import { FavoriteButton } from "@sverg84/kkds-react";
import { DocBlock, Row } from "../../parts";

function fakeSave(fail: boolean) {
  return new Promise<void>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("network")) : resolve()), 600),
  );
}

export function FavoriteButtonDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Heart toggle that saves a recipe to favorites, with optimistic updates."
        whenToUse={["RecipeCard action slot", "Recipe detail header"]}
        whenNotToUse={["Generic on/off settings — use Switch"]}
        composition="Return a promise from onPressedChange to make it optimistic: it flips immediately and reverts if the promise rejects."
        accessibility="Constant name ('Save {title} to favorites') with aria-pressed for state. Saved = filled heart (shape change, not only colour). Outcomes — saved, removed, or failed — are announced politely."
        example={`<RecipeCard
  …
  action={
    <FavoriteButton
      recipeTitle={recipe.title}
      defaultPressed={recipe.isFavorited}
      onPressedChange={(saved) => setFavorite(recipe.id, saved)}
    />
  }
/>`}
      />
      <div className="rounded-xl border bg-card p-6">
        <Row label="States">
          <FavoriteButton recipeTitle="Pasta Carbonara" onPressedChange={() => fakeSave(false)} />
          <FavoriteButton recipeTitle="Mango Avocado Salad" defaultPressed />
          <FavoriteButton
            recipeTitle="Lava Cake"
            label="Save Lava Cake to favorites (always fails)"
            onPressedChange={() => fakeSave(true)}
          />
        </Row>
      </div>
    </div>
  );
}
