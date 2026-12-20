import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ALLERGEN_META, AllergenList } from "../../src";

const meta = {
  title: "KitchenKin/AllergenList",
  component: AllergenList,
  args: {
    allergens: ["DAIRY", "EGGS", "WHEAT"],
    title: "Contains",
    variant: "section",
    headingLevel: 3,
  },
  argTypes: {
    variant: { control: "radio", options: ["section", "inline"] },
    headingLevel: { control: "select", options: [2, 3, 4, 5, 6] },
    emptyText: { control: "text" },
  },
  // The default h3 sits under a recipe's h2 on a detail page; give it one here
  // so the outline is valid.
  decorators: [
    (Story) => (
      <article
        aria-labelledby="allergen-list-recipe"
        className="max-w-md space-y-3"
      >
        <h2 id="allergen-list-recipe" className="text-xl font-semibold">
          Pasta Carbonara
        </h2>
        <Story />
      </article>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Groups `AllergenBadge`s under a "Contains" name. `section` renders a `<section>` labelled by a real heading (detail pages); `inline` renders just the list, named by `title` (compact surfaces such as `RecipeCard`). Duplicates in any casing are removed. Badges are list items, so the count is announced.',
      },
    },
  },
} satisfies Meta<typeof AllergenList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Section: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 3, name: "Contains" });
    await expect(heading).toBeVisible();
    const region = canvas.getByRole("region", { name: "Contains" });
    await expect(region).toContainElement(heading);
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

export const Inline: Story = {
  args: { variant: "inline" },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("heading", { name: "Contains" }),
    ).toBeNull();
    await expect(canvas.getByRole("list", { name: "Contains" })).toBeVisible();
  },
};

export const EveryAllergen: Story = {
  args: { allergens: Object.keys(ALLERGEN_META) },
};

export const CustomTitleAndHeadingLevel: Story = {
  args: { title: "Allergens", headingLevel: 4 },
  render: (args) => (
    <section aria-labelledby="allergen-list-safety" className="space-y-2">
      <h3 id="allergen-list-safety" className="font-medium">
        Food safety
      </h3>
      <AllergenList {...args} />
    </section>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 4, name: "Allergens" }),
    ).toBeVisible();
  },
};

/** "Dairy", "DAIRY", and "dairy" are one allergen. */
export const DuplicatesRemoved: Story = {
  args: {
    allergens: ["Dairy", "DAIRY", "dairy", "TreeNuts", "TREE_NUTS", "EGGS"],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);
  },
};

export const EmptyWithText: Story = {
  args: { allergens: [], emptyText: "No major allergens" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No major allergens")).toBeVisible();
    await expect(canvas.queryByRole("list")).toBeNull();
  },
};

/** With no allergens and no `emptyText`, nothing renders. */
export const EmptyRendersNothing: Story = {
  args: { allergens: [] },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=allergen-list]"),
    ).toBeNull();
  },
};

export const InlineWrapsOnMobile: Story = {
  args: { variant: "inline", allergens: Object.keys(ALLERGEN_META) },
  globals: { viewport: { value: "mobile", isRotated: false } },
};
