import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { CategoryBadge, RECIPE_CATEGORIES } from "../../src";

const CATEGORIES = Object.keys(RECIPE_CATEGORIES);

const meta = {
  title: "KitchenKin/CategoryBadge",
  component: CategoryBadge,
  args: {
    label: "ITALIAN",
  },
  argTypes: {
    label: { control: "select", options: CATEGORIES },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Warm, filled secondary badge for recipe categories, cuisines, and meal types. Raw tags are title-cased for display; known categories use their canonical `RECIPE_CATEGORIES` label. Not for allergens (`AllergenBadge`) or diets (`DietaryBadge`).",
      },
    },
  },
} satisfies Meta<typeof CategoryBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every category in `RECIPE_CATEGORIES`. */
export const AllKnownCategories: Story = {
  render: () => (
    <ul aria-label="Tags" className="flex max-w-xl flex-wrap gap-1.5">
      {CATEGORIES.map((key) => (
        <li key={key}>
          <CategoryBadge label={key} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    for (const label of Object.values(RECIPE_CATEGORIES)) {
      await expect(canvas.getByText(label)).toBeVisible();
    }
  },
};

/** Free-form tags from the data layer are humanised. */
export const FreeFormTags: Story = {
  render: () => (
    <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
      {["GLUTEN_FREE", "italian", "OnePot", "MIDDLE_EASTERN", "weeknight"].map(
        (tag) => (
          <li key={tag}>
            <CategoryBadge label={tag} />
          </li>
        ),
      )}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Gluten Free")).toBeVisible();
    await expect(canvas.getByText("Italian")).toBeVisible();
    await expect(canvas.getByText("One Pot")).toBeVisible();
    await expect(canvas.getByText("Middle Eastern")).toBeVisible();
    await expect(canvas.getByText("Weeknight")).toBeVisible();
  },
};

export const LongLabel: Story = {
  args: { label: "Slow cooker weekend batch cooking" },
  render: (args) => (
    <div className="max-w-40">
      <CategoryBadge {...args} />
    </div>
  ),
};
