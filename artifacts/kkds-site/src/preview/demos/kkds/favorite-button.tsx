"use client";

import { FavoriteButton } from "@sverg84/kkds-web";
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
        accessibility="Constant name ('Save {title} to favorites') with aria-pressed for state. Saved = filled heart (shape change, not only colour). showLabel adds constant visible text ('Favorite'); the name then starts with it ('Favorite {title}') and never changes to 'Favorited', so it can't contradict aria-pressed. Outcomes — saved, removed, or failed — are announced politely."
        example={`<RecipeCard
  …
  action={
    <FavoriteButton
      recipeTitle={recipe.title}
      defaultPressed={recipe.isFavorited}
      onPressedChange={(saved) => setFavorite(recipe.id, saved)}
    />
  }
/>

// Recipe detail header: visible text, same toggle semantics
<FavoriteButton recipeTitle={recipe.title} showLabel />`}
      />
      <div className="space-y-6 rounded-xl border bg-card p-6">
        <Row label="With visible text (showLabel)">
          <FavoriteButton
            recipeTitle="Pasta Carbonara"
            showLabel
            onPressedChange={() => fakeSave(false)}
          />
          <FavoriteButton
            recipeTitle="Mango Avocado Salad"
            showLabel
            defaultPressed
            size="default"
          />
        </Row>
        <Row label="Icon only (default)">
          <FavoriteButton
            recipeTitle="Pasta Carbonara"
            onPressedChange={() => fakeSave(false)}
          />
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
