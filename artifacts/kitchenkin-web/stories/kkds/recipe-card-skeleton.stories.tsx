import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { RecipeCard, RecipeCardSkeleton } from "../../src";
import { RECIPES } from "../fixtures";

const [CARBONARA, SALAD] = RECIPES;

const meta = {
  title: "KitchenKin/RecipeCardSkeleton",
  component: RecipeCardSkeleton,
  args: {
    count: 1,
    label: "Loading recipes",
  },
  argTypes: {
    count: { control: { type: "number", min: 1, max: 9 } },
  },
  render: (args) => (
    <div className={args.count === 1 ? "max-w-sm" : undefined}>
      <RecipeCardSkeleton {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Loading placeholder that matches `RecipeCard` exactly, so content loading in causes no layout shift. `count > 1` renders the standard 1 → 2 → 3 column grid. The root is a polite `role="status"` with visually hidden `label` text; the shapes are `aria-hidden`.',
      },
    },
  },
} satisfies Meta<typeof RecipeCardSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Single: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading recipes",
    );
    await expect(
      canvasElement.querySelector(
        "[data-slot=recipe-card-skeleton] > [aria-hidden=true]",
      ),
    ).not.toBeNull();
  },
};

export const Count: Story = {
  args: { count: 6 },
  play: async ({ canvas, canvasElement }) => {
    // One status for the whole grid, not one per card.
    await expect(canvas.getAllByRole("status")).toHaveLength(1);
    await expect(
      canvasElement.querySelectorAll("[data-slot=card]"),
    ).toHaveLength(6);
  },
};

export const CountOnMobile: Story = {
  args: { count: 3 },
  globals: { viewport: { value: "mobile", isRotated: false } },
};

export const CustomLabel: Story = {
  args: { label: "Loading your favorites" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading your favorites",
    );
  },
};

/**
 * A skeleton beside a real card with the same content shape (title, tags,
 * allergens, two-line description, times). Top-aligned, so each keeps its
 * natural height: they should match.
 */
export const NextToRecipeCard: Story = {
  render: () => (
    <section aria-labelledby="skeleton-compare" className="space-y-4">
      <h2 id="skeleton-compare" className="text-xl font-semibold">
        Recipes
      </h2>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          gap: "1.5rem",
        }}
      >
        {/* Inline widths: the comparison must not depend on story-only utilities. */}
        <div style={{ width: "20rem" }} data-testid="real">
          <RecipeCard
            {...CARBONARA}
            tags={[...CARBONARA.tags]}
            allergens={[...CARBONARA.allergens]}
          />
        </div>
        <div style={{ width: "20rem" }} data-testid="skeleton">
          <RecipeCardSkeleton />
        </div>
      </div>
    </section>
  ),
  play: async ({ canvas }) => {
    const real = canvas.getByTestId("real").querySelector("[data-slot=card]")!;
    const skeleton = canvas
      .getByTestId("skeleton")
      .querySelector("[data-slot=card]")!;
    const realHeight = real.getBoundingClientRect().height;
    const skeletonHeight = skeleton.getBoundingClientRect().height;
    await expect(skeletonHeight).toBeCloseTo(realHeight, 0);
  },
};

/** Loading the next page: skeletons share the grid with loaded cards. */
export const InGridWithRecipeCards: Story = {
  render: () => (
    <section aria-labelledby="skeleton-grid" className="space-y-4">
      <h2 id="skeleton-grid" className="text-xl font-semibold">
        Recipes
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[CARBONARA, SALAD].map((recipe) => (
          <RecipeCard
            key={recipe.id}
            {...recipe}
            tags={[...recipe.tags]}
            allergens={"allergens" in recipe ? [...recipe.allergens] : []}
            href={`#recipe/${recipe.id}`}
          />
        ))}
        <RecipeCardSkeleton label="Loading more recipes" />
      </div>
    </section>
  ),
};
