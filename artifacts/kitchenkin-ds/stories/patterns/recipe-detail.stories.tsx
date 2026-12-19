import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import {
  AllergenList,
  CategoryBadge,
  FavoriteButton,
  IngredientList,
  RecipeAuthor,
  RecipeImage,
  RecipeMetadata,
  RecipeSteps,
  Separator,
  ServingsStepper,
  type RecipeDetail,
} from "../../src";
import { RECIPE_DETAIL } from "../fixtures";

function RecipeDetailPage({ recipe }: { recipe: RecipeDetail }) {
  const baseServings = recipe.servings ?? 4;
  const [servings, setServings] = React.useState(baseServings);
  const [saved, setSaved] = React.useState(recipe.isFavorited ?? false);
  const count =
    (recipe.favoriteCount ?? 0) + (saved && !recipe.isFavorited ? 1 : 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <article
        aria-labelledby="recipe-title"
        className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_3fr]"
      >
        {/* Left column: image + actions. */}
        <div className="space-y-3">
          <RecipeImage
            src={recipe.imageUrl}
            alt={recipe.title}
            aspectRatio={4 / 3}
            priority
          />
          <div className="flex items-center gap-2">
            <FavoriteButton
              recipeTitle={recipe.title}
              pressed={saved}
              onPressedChange={setSaved}
              showLabel
              size="default"
            />
            <span className="text-sm text-muted-foreground tabular-nums">
              {count} saves
            </span>
          </div>
        </div>

        {/* Right column: content, in the priority order from docs/patterns.md. */}
        <div className="min-w-0 space-y-5">
          <h1 id="recipe-title" className="text-3xl font-bold tracking-tight">
            {recipe.title}
          </h1>
          {recipe.author && (
            <RecipeAuthor
              name={recipe.author.displayName}
              avatarUrl={recipe.author.avatarUrl}
              subtitle={recipe.author.subtitle}
            />
          )}
          <RecipeMetadata
            prepTime={recipe.prepTime}
            cookTime={recipe.cookTime}
            servings={recipe.servings}
          />
          {recipe.tags && recipe.tags.length > 0 && (
            <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
              {recipe.tags.map((tag) => (
                <li key={tag}>
                  <CategoryBadge label={tag} />
                </li>
              ))}
            </ul>
          )}
          {recipe.description && (
            <p className="leading-relaxed text-muted-foreground">
              {recipe.description}
            </p>
          )}
          {recipe.allergens && recipe.allergens.length > 0 && (
            <AllergenList
              allergens={recipe.allergens}
              title="Contains allergens"
              headingLevel={2}
            />
          )}

          <Separator />

          <section aria-labelledby="ingredients-heading" className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="ingredients-heading" className="text-xl font-semibold">
                Ingredients
              </h2>
              <ServingsStepper
                value={servings}
                onValueChange={setServings}
                min={1}
                max={24}
              />
            </div>
            <IngredientList
              ingredients={recipe.ingredients}
              scale={servings / baseServings}
              checkable
            />
          </section>

          <Separator />

          <RecipeSteps
            title="Instructions"
            headingLevel={2}
            steps={recipe.steps}
          />
        </div>
      </article>
    </main>
  );
}

const meta = {
  title: "KitchenKin/Patterns/RecipeDetail",
  component: RecipeDetailPage,
  args: { recipe: RECIPE_DETAIL },
  parameters: {
    layout: "fullscreen",
    kkds: { bare: true },
    docs: {
      description: {
        component:
          "The full recipe view (docs/patterns.md §2): a `2fr / 3fr` grid with the image and favorite action on the left and the title (`h1`), author, metadata, tags, allergens, scalable ingredients (`ServingsStepper` + `IngredientList scale`), and `RecipeSteps` on the right. Sections are `h2`s.",
      },
    },
  },
} satisfies Meta<typeof RecipeDetailPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("main")).toBeInTheDocument();
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Pasta Carbonara" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("img", { name: "Pasta Carbonara" }),
    ).toBeInTheDocument();
    const h2s = canvas
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    await expect(h2s).toEqual([
      "Contains allergens",
      "Ingredients",
      "Instructions",
    ]);
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};

export const ScaleServings: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("400 g")).toBeVisible();
    const increase = canvas.getByRole("button", { name: "Increase servings" });
    await userEvent.click(increase);
    await userEvent.click(increase);
    // 4 → 6 servings scales every parseable amount by 1.5.
    await expect(canvas.getByRole("textbox", { name: "Servings" })).toHaveValue(
      "6",
    );
    await waitFor(() => expect(canvas.getByText("600 g")).toBeVisible());
    await expect(canvas.getByText("225 g")).toBeVisible();
  },
};

export const SaveToFavorites: Story = {
  play: async ({ canvas }) => {
    const favorite = canvas.getByRole("button", {
      name: "Favorite Pasta Carbonara",
    });
    await expect(canvas.getByText("128 saves")).toBeVisible();
    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByText("129 saves")).toBeVisible();
  },
};

export const MinimalRecipe: Story = {
  args: {
    recipe: {
      id: "plain-rice",
      title: "Perfect Steamed Rice",
      imageUrl: null,
      prepTime: "2 min",
      cookTime: "15 min",
      servings: 2,
      ingredients: [
        { quantity: "1", unit: "cup", name: "jasmine rice" },
        { quantity: "1 1/4", unit: "cup", name: "water" },
      ],
      steps: [
        "Rinse the rice until the water runs clear.",
        "Simmer covered for 12 minutes, then rest off the heat for 5.",
      ],
    },
  },
};
