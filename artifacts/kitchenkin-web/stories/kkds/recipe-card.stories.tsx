import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";

import {
  FavoriteButton,
  RecipeCard,
  type RecipeCardHeadingLevel,
  type RecipeCardProps,
  type RecipeSummary,
} from "../../src";
import { LONG_RECIPE, RECIPES } from "../fixtures";

type RecipeFixture = Omit<RecipeSummary, "tags" | "allergens"> & {
  tags?: readonly string[];
  allergens?: readonly string[];
};

/** RecipeCard props from fixture data (fixtures hold readonly arrays). */
function cardProps(recipe: RecipeFixture): RecipeCardProps {
  return {
    ...recipe,
    tags: [...(recipe.tags ?? [])],
    allergens: [...(recipe.allergens ?? [])],
  };
}

const [CARBONARA, SALAD, CURRY, LAVA_CAKE] = RECIPES;
const HEADING_LEVELS = [
  2, 3, 4, 5, 6,
] as const satisfies readonly RecipeCardHeadingLevel[];

const meta = {
  title: "KitchenKin/RecipeCard",
  component: RecipeCard,
  args: {
    ...cardProps(CARBONARA),
    id: undefined,
    headingLevel: 3,
  },
  argTypes: {
    headingLevel: { control: "select", options: HEADING_LEVELS },
    href: { control: "text" },
    action: { control: false },
    renderLink: { control: false },
    renderImage: { control: false },
  },
  decorators: [
    (Story, context) =>
      context.parameters.outline === false ? (
        <Story />
      ) : (
        // Cards default to h3, under a section h2, as on a real page.
        <section aria-labelledby="recipe-card-section" className="space-y-4">
          <h2 id="recipe-card-section" className="text-xl font-semibold">
            Recipes
          </h2>
          <Story />
        </section>
      ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The primary recipe content unit. With `href`, one stretched link covers the card, named by the title (`aria-labelledby` when `id` is set, otherwise visually hidden "View recipe: {title}"). The photo is decorative. Put controls such as `FavoriteButton` in `action`, which sits above the link and outside it (no nested interactive elements). Match `headingLevel` to the page outline. Always render in the grid `grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3`.',
      },
    },
  },
  render: (args) => (
    <div className="max-w-sm">
      <RecipeCard {...args} />
    </div>
  ),
} satisfies Meta<typeof RecipeCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { href: "#recipe/pasta-carbonara" },
};

export const FullProps: Story = {
  args: {
    id: CARBONARA.id,
    href: `#recipe/${CARBONARA.id}`,
    action: <FavoriteButton recipeTitle={CARBONARA.title} />,
  },
};

/** No photo: the branded placeholder keeps the 16:9 frame. */
export const NoImage: Story = {
  args: { ...cardProps(LAVA_CAKE), id: undefined },
};

export const NoTags: Story = {
  args: { tags: [], allergens: [] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("list", { name: "Tags" })).toBeNull();
    await expect(canvas.queryByRole("list", { name: "Contains" })).toBeNull();
  },
};

/** Known dietary tags render as DietaryBadge, others as CategoryBadge; allergens get their own "Contains" list. */
export const WithAllergens: Story = {
  args: {
    tags: ["INDIAN", "VEGAN", "GLUTEN_FREE"],
    allergens: ["TREE_NUTS", "SESAME", "SOY"],
  },
  play: async ({ canvas }) => {
    const tags = canvas.getByRole("list", { name: "Tags" });
    await expect(
      tags.querySelectorAll("[data-slot=dietary-badge]"),
    ).toHaveLength(2);
    const contains = canvas.getByRole("list", { name: "Contains" });
    await expect(
      contains.querySelectorAll("[data-slot=allergen-badge]"),
    ).toHaveLength(3);
  },
};

export const NoDescriptionOrTimes: Story = {
  args: { description: null, prepTime: null, cookTime: null },
};

/** Without an `id`, the link is named by visually hidden "View recipe: {title}" text. */
export const WithHref: Story = {
  args: { href: `#recipe/${CARBONARA.id}` },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", {
      name: "View recipe: Pasta Carbonara",
    });
    await expect(link).toHaveAttribute("href", `#recipe/${CARBONARA.id}`);
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    // The photo is decorative: the title names the card.
    await expect(canvas.queryByRole("img")).toBeNull();
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};

/** With an `id`, the link is labelled by the visible title. */
export const WithIdLabelledLink: Story = {
  args: { id: CARBONARA.id, href: `#recipe/${CARBONARA.id}` },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", {
      level: 3,
      name: CARBONARA.title,
    });
    const link = canvas.getByRole("link", { name: CARBONARA.title });
    await expect(link).toHaveAttribute("aria-labelledby", heading.id);
    // One naming strategy only: no hidden text when labelled by the title.
    await expect(link).toBeEmptyDOMElement();
  },
};

/** The action sits above the link surface, outside the link, and is a separate tab stop. */
export const WithAction: Story = {
  args: {
    id: SALAD.id,
    ...cardProps(SALAD),
    href: `#recipe/${SALAD.id}`,
    action: <FavoriteButton recipeTitle={SALAD.title} />,
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: SALAD.title });
    const favorite = canvas.getByRole("button", {
      name: `Save ${SALAD.title} to favorites`,
    });
    await expect(link).not.toContainElement(favorite);
    await expect(favorite.closest("a")).toBeNull();

    await userEvent.tab();
    await expect(link).toHaveFocus();
    await userEvent.tab();
    await expect(favorite).toHaveFocus();

    await expect(favorite).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
  },
};

export const WithoutLink: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull();
    await expect(
      canvas.getByRole("heading", { name: CARBONARA.title }),
    ).toBeVisible();
  },
};

/** Each level placed under a heading one level up, as it would be on a page. */
export const HeadingLevels: Story = {
  parameters: { outline: false },
  render: (args) => (
    <div className="flex flex-col gap-8">
      {HEADING_LEVELS.map((level) => {
        const Parent = `h${level - 1}` as "h1" | "h2" | "h3" | "h4" | "h5";
        return (
          <section key={level} className="flex flex-col gap-3">
            <Parent className="text-sm font-medium text-muted-foreground">
              Section heading (h{level - 1})
            </Parent>
            <div className="max-w-sm">
              <RecipeCard
                {...args}
                title={`${CARBONARA.title} (h${level})`}
                headingLevel={level}
              />
            </div>
          </section>
        );
      })}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const level of HEADING_LEVELS) {
      await expect(
        canvas.getByRole("heading", {
          level,
          name: `${CARBONARA.title} (h${level})`,
        }),
      ).toBeVisible();
    }
  },
};

/** Long titles wrap, the description clamps to two lines, and badges wrap. */
export const LongContent: Story = {
  args: {
    ...cardProps(LONG_RECIPE),
    id: undefined,
    href: `#recipe/${LONG_RECIPE.id}`,
    action: <FavoriteButton recipeTitle={LONG_RECIPE.title} />,
  },
  render: (args) => (
    <div className="flex flex-wrap items-start gap-6">
      <div className="w-full max-w-sm">
        <RecipeCard {...args} />
      </div>
      <div className="w-64">
        <RecipeCard {...args} />
      </div>
    </div>
  ),
};

/** The standard 1 → 2 → 3 column grid, on a phone. */
export const ResponsiveGrid: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
  render: () => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {[...RECIPES, LONG_RECIPE].map((recipe) => (
        <RecipeCard
          key={recipe.id}
          {...cardProps(recipe)}
          href={`#recipe/${recipe.id}`}
          action={<FavoriteButton recipeTitle={recipe.title} />}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(RECIPES.length + 1);
    await expect(canvas.getByRole("link", { name: CURRY.title })).toBeVisible();
  },
};

/** The same grid at full width. */
export const Grid: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {RECIPES.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          {...cardProps(recipe)}
          href={`#recipe/${recipe.id}`}
          action={<FavoriteButton recipeTitle={recipe.title} />}
        />
      ))}
    </div>
  ),
};

/** `renderLink` swaps the anchor for a framework link and keeps the focus surface. */
export const RenderLink: Story = {
  args: {
    href: `#recipe/${CARBONARA.id}`,
    renderLink: ({ children, ...props }) => (
      <a {...props} data-router-link="true">
        {children}
      </a>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "View recipe: Pasta Carbonara" }),
    ).toHaveAttribute("data-router-link", "true");
  },
};
