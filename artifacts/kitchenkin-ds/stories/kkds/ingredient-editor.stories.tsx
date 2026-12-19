import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  IngredientEditor,
  type IngredientEditorItem,
  type IngredientEditorProps,
  type RepeatableFieldRowErrors,
} from "../../src";
import { INGREDIENTS } from "../fixtures";

const UNITS = ["g", "kg", "ml", "l", "tsp", "tbsp", "cup", "oz", "lb"];

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

/** KitchenKin's DTO shape: `amount`, and no row ids. */
const FILLED: IngredientEditorItem[] = INGREDIENTS.map(
  ({ quantity, unit, name, note }) => ({
    amount: quantity ?? "",
    unit: unit ?? "",
    name: note ? `${name}, ${note}` : name,
  }),
);

function ingredientErrors(
  item: IngredientEditorItem,
): RepeatableFieldRowErrors {
  const amount = item.amount ?? item.quantity ?? "";
  return {
    name: item.name.trim() ? undefined : "Enter an ingredient name.",
    amount:
      amount && !/^[\d\s./]+$/.test(amount)
        ? "Use a number, like 2 or 1/2."
        : undefined,
  };
}

/** Holds the rows in state so typing, Add, and Remove work in the canvas. */
function Controlled(props: IngredientEditorProps) {
  const [items, setItems] = React.useState<IngredientEditorItem[]>([
    ...props.ingredients,
  ]);
  return (
    <div className="max-w-xl">
      <IngredientEditor
        {...props}
        ingredients={items}
        onIngredientsChange={(next) => {
          setItems(next);
          props.onIngredientsChange(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "KitchenKin/IngredientEditor",
  component: IngredientEditor,
  args: {
    ingredients: FILLED,
    onIngredientsChange: fn(),
    legend: "Ingredients",
    quantityField: "amount",
    unitOptions: UNITS,
    minItems: 1,
  },
  argTypes: {
    legend: { control: "text" },
    description: { control: "text" },
    quantityField: { control: "radio", options: ["quantity", "amount"] },
    minItems: { control: "number" },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Amount / unit / name rows on top of `RepeatableFieldList`, for recipe create and edit forms. Every input is named with its row ("Amount, ingredient 2"), remove buttons say what they remove, Add focuses the new row, and `getRowErrors` messages are linked to the field they describe.',
      },
    },
  },
} satisfies Meta<typeof IngredientEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** A new recipe: one blank row (minItems = 1). */
export const Empty: Story = {
  args: {
    ingredients: [{ amount: "", unit: "", name: "" }],
    description: "List each ingredient with its amount. Units are optional.",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Ingredients" }),
    ).toBeInTheDocument();
    // minItems = 1: the only row cannot be removed.
    await expect(
      canvas.getByRole("button", { name: "Remove ingredient 1" }),
    ).toBeDisabled();
  },
};

/** An empty list with no minimum: only the Add button. */
export const NoRows: Story = {
  args: { ingredients: [], minItems: 0 },
  play: async ({ canvasElement, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Add ingredient" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Amount, ingredient 1" }),
      ).toHaveFocus(),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Ingredient 1 added"),
    );
  },
};

export const Filled: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Amount, ingredient 1" }),
    ).toHaveValue("400");
    await expect(
      canvas.getByRole("button", { name: "Remove ingredient 1: spaghetti" }),
    ).toBeEnabled();
  },
};

export const RowErrors: Story = {
  args: {
    ingredients: [
      { amount: "400", unit: "g", name: "spaghetti" },
      { amount: "a few", unit: "", name: "egg yolks" },
      { amount: "", unit: "", name: "" },
    ],
    getRowErrors: ingredientErrors,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const amount2 = canvas.getByRole("textbox", {
      name: "Amount, ingredient 2",
    });
    await expect(amount2).toHaveAttribute("aria-invalid", "true");
    await expect(amount2).toHaveAccessibleDescription(
      "Use a number, like 2 or 1/2.",
    );
    const name3 = canvas.getByRole("textbox", { name: "Name, ingredient 3" });
    await expect(name3).toHaveAccessibleDescription(
      "Enter an ingredient name.",
    );
    // With unitOptions the Unit field is a combobox (an input with a datalist).
    await expect(
      canvas.getByRole("combobox", { name: "Unit, ingredient 3" }),
    ).not.toHaveAttribute("aria-invalid");

    // Fixing the field clears its error.
    await userEvent.type(name3, "Pecorino");
    await expect(name3).not.toHaveAttribute("aria-invalid");
  },
};

export const AddAndRemove: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Add ingredient" }),
    );
    const newAmount = await canvas.findByRole("textbox", {
      name: "Amount, ingredient 7",
    });
    await waitFor(() => expect(newAmount).toHaveFocus());
    await userEvent.keyboard("2");
    await userEvent.tab();
    await userEvent.keyboard("tbsp");
    await userEvent.tab();
    await userEvent.keyboard("olive oil");
    await expect(args.onIngredientsChange).toHaveBeenLastCalledWith(
      expect.arrayContaining([
        { amount: "2", unit: "tbsp", name: "olive oil" },
      ]),
    );

    // Remove moves focus to the row that took its place.
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove ingredient 1: spaghetti" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Amount, ingredient 1" }),
      ).toHaveFocus(),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain(
        "Ingredient 1 removed. 6 ingredients.",
      ),
    );
  },
};
