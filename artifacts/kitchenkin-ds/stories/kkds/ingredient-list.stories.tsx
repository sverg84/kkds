import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";

import { IngredientList, type RecipeIngredient } from "../../src";
import { INGREDIENTS } from "../fixtures";

const LONG_LIST: RecipeIngredient[] = [
  { id: "l1", quantity: "2", unit: "tbsp", name: "olive oil" },
  { id: "l2", quantity: "1", name: "large onion", note: "finely diced" },
  { id: "l3", quantity: "4", name: "garlic cloves", note: "crushed" },
  {
    id: "l4",
    quantity: "1",
    unit: "tbsp",
    name: "fresh ginger",
    note: "grated",
  },
  { id: "l5", quantity: "2", unit: "tsp", name: "ground cumin" },
  { id: "l6", quantity: "2", unit: "tsp", name: "ground coriander" },
  { id: "l7", quantity: "1", unit: "tsp", name: "turmeric" },
  {
    id: "l8",
    quantity: "1/2",
    unit: "tsp",
    name: "chilli flakes",
    note: "or to taste",
  },
  {
    id: "l9",
    quantity: "1 1/2",
    unit: "cup",
    name: "red lentils",
    note: "rinsed",
  },
  { id: "l10", quantity: "400", unit: "ml", name: "coconut milk" },
  { id: "l11", quantity: "400", unit: "g", name: "chopped tomatoes" },
  { id: "l12", quantity: "750", unit: "ml", name: "vegetable stock" },
  { id: "l13", quantity: "2", unit: "cup", name: "baby spinach" },
  { id: "l14", quantity: "1", name: "lime", note: "juiced" },
  { id: "l15", quantity: "a pinch", name: "salt" },
  { id: "l16", quantity: null, name: "fresh coriander", note: "to serve" },
];

/** KitchenKin's DTOs name the amount `amount`; the list reads either. */
const WITH_NOTES: RecipeIngredient[] = [
  {
    amount: "250",
    unit: "g",
    name: "unsalted butter",
    note: "softened, plus extra for the tin",
  },
  { amount: "1 1/4", unit: "cup", name: "caster sugar" },
  { amount: "3", name: "large eggs", note: "at room temperature" },
  { amount: "a splash", name: "vanilla extract" },
  { amount: null, name: "icing sugar", note: "for dusting (optional)" },
];

const meta = {
  title: "KitchenKin/IngredientList",
  component: IngredientList,
  args: {
    ingredients: INGREDIENTS,
    title: "Ingredients",
    scale: 1,
    checkable: false,
  },
  argTypes: {
    scale: { control: { type: "number", min: 0.25, max: 4, step: 0.25 } },
    checkable: { control: "boolean" },
    title: { control: "text" },
    headingLevel: { control: "select", options: [2, 3, 4, 5, 6] },
  },
  render: (args) => (
    <div className="max-w-md">
      <IngredientList {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A recipe\'s ingredients as a `<ul>`: amount + unit, name, and an optional note. `scale` multiplies parseable quantities ("1/2" × 3 → "1 1/2"); text like "a pinch" is left as written. `checkable` makes each row a labelled checkbox for cooking mode.',
      },
    },
  },
} satisfies Meta<typeof IngredientList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 2, name: "Ingredients" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("region", { name: "Ingredients" }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      INGREDIENTS.length,
    );
  },
};

export const WithoutTitle: Story = {
  args: { title: undefined },
};

/** Cooking for 6 from a recipe written for 4. */
export const ScaledServings: Story = {
  args: { scale: 6 / 4, title: "Ingredients (6 servings)" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("600 g")).toBeVisible();
    // "1/2" × 1.5 = "3/4"; unparseable or missing amounts are left alone.
    await expect(canvas.getByText("3/4 cup")).toBeVisible();
    await expect(canvas.getByText("black pepper")).toBeVisible();
  },
};

export const ScaleComparison: Story = {
  render: (args) => (
    <div className="grid gap-6 md:grid-cols-3">
      <IngredientList {...args} scale={0.5} title="Serves 2" headingLevel={2} />
      <IngredientList {...args} scale={1} title="Serves 4" headingLevel={2} />
      <IngredientList {...args} scale={2} title="Serves 8" headingLevel={2} />
    </div>
  ),
};

export const Checkable: Story = {
  args: { checkable: true },
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "400 g spaghetti" });
    await expect(checkbox).not.toBeChecked();
    // The whole row is the label, so clicking the text ticks it.
    await userEvent.click(canvas.getByText("spaghetti"));
    await expect(checkbox).toBeChecked();
    // Keyboard: Space toggles a focused row.
    const second = canvas.getByRole("checkbox", { name: /guanciale/ });
    second.focus();
    await userEvent.keyboard(" ");
    await expect(second).toBeChecked();
  },
};

export const WithNotes: Story = {
  args: { ingredients: WITH_NOTES, title: "For the sponge" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/softened, plus extra for the tin/),
    ).toBeVisible();
    await expect(canvas.getByText("a splash")).toBeVisible();
  },
};

export const LongList: Story = {
  args: { ingredients: LONG_LIST, title: "Ingredients", checkable: true },
};

export const Empty: Story = {
  args: { ingredients: [] },
};
