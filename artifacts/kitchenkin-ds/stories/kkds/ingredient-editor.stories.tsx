import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  IngredientEditor,
  isIngredientSection,
  type IngredientEditorEntry,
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
const FILLED: IngredientEditorEntry[] = INGREDIENTS.map(
  ({ quantity, unit, name, note }) => ({
    amount: quantity ?? "",
    unit: unit ?? "",
    name,
    note: note ?? "",
  }),
);

/** A two-part recipe: dough and sauce, with an optional garnish. */
const SECTIONED: IngredientEditorEntry[] = [
  { kind: "section", title: "For the dough" },
  { amount: "500", unit: "g", name: "bread flour", note: "" },
  { amount: "325", unit: "mL", name: "water", note: "lukewarm" },
  { amount: "10", unit: "g", name: "salt", note: "" },
  { kind: "section", title: "For the sauce" },
  { amount: "1", unit: "can", name: "crushed tomatoes", note: "" },
  { amount: "2-3", unit: "", name: "garlic cloves", note: "grated" },
  { amount: "", unit: "", name: "basil leaves", note: "to finish", optional: true },
];

function ingredientErrors(
  item: IngredientEditorEntry,
): RepeatableFieldRowErrors {
  if (isIngredientSection(item)) {
    return { title: item.title.trim() ? undefined : "Name this section." };
  }
  const amount = item.amount ?? item.quantity ?? "";
  return {
    name: item.name.trim() ? undefined : "Enter an ingredient name.",
    amount:
      amount && !/^[\d\s./-]+$/.test(amount)
        ? "Use a number or range, like 2, 1/2 or 2-3."
        : undefined,
  };
}

/** Holds the rows in state so typing, Add, and Remove work in the canvas. */
function Controlled(props: IngredientEditorProps<IngredientEditorEntry>) {
  const [items, setItems] = React.useState<IngredientEditorEntry[]>([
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
  component: IngredientEditor<IngredientEditorEntry>,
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
    sections: { control: "boolean" },
    withNote: { control: "boolean" },
    withOptional: { control: "boolean" },
    reorderable: { control: "boolean" },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Amount / unit / name rows on top of `RepeatableFieldList`, for recipe create and edit forms. Every input is named with its row ("Amount, ingredient 2"), remove buttons say what they remove, Add focuses the new row, and `getRowErrors` messages are linked to the field they describe. Opt in to section headings (`sections`), a Note field (`withNote`), an Optional checkbox (`withOptional`) and Move up / Move down buttons (`reorderable`).',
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
      "Use a number or range, like 2, 1/2 or 2-3.",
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

/** Every option on: sections, notes, optional, and reordering. */
export const Sections: Story = {
  args: {
    ingredients: SECTIONED,
    sections: true,
    withNote: true,
    withOptional: true,
    reorderable: true,
    getRowErrors: ingredientErrors,
  },
  play: async ({ canvas }) => {
    // Sections and ingredients are numbered separately.
    await expect(
      canvas.getByRole("textbox", { name: "Title, section 2" }),
    ).toHaveValue("For the sauce");
    await expect(
      canvas.getByRole("textbox", { name: "Name, ingredient 4" }),
    ).toHaveValue("crushed tomatoes");
    await expect(
      canvas.getByRole("checkbox", { name: "Optional, ingredient 6" }),
    ).toBeChecked();
    await expect(
      canvas.getByRole("textbox", { name: "Note, ingredient 2" }),
    ).toHaveValue("lukewarm");
  },
};

export const AddSection: Story = {
  args: {
    ingredients: FILLED.slice(0, 2),
    sections: true,
    getRowErrors: ingredientErrors,
  },
  play: async ({ canvasElement, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add section" }));
    const title = await canvas.findByRole("textbox", {
      name: "Title, section 1",
    });
    await waitFor(() => expect(title).toHaveFocus());
    await expect(title).toHaveAccessibleDescription("Name this section.");
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Section 1 added"),
    );
    await userEvent.keyboard("For the topping");
    await expect(title).not.toHaveAttribute("aria-invalid");
  },
};

export const NotesAndOptional: Story = {
  args: { withNote: true, withOptional: true },
  play: async ({ canvas, args }) => {
    const optional = canvas.getByRole("checkbox", {
      name: "Optional, ingredient 6",
    });
    await userEvent.click(optional);
    await expect(optional).toBeChecked();
    await expect(args.onIngredientsChange).toHaveBeenLastCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ name: "black pepper", optional: true }),
      ]),
    );
  },
};

/** Keyboard reordering: focus stays on the Move button of the row that moved. */
export const Reorder: Story = {
  args: { ingredients: SECTIONED, sections: true, reorderable: true },
  play: async ({ canvasElement, canvas, args }) => {
    // The first row can't move up, but stays focusable.
    const firstUp = canvas.getByRole("button", {
      name: "Move section 1 up: For the dough",
    });
    await expect(firstUp).toHaveAttribute("aria-disabled", "true");

    // Move the first sauce ingredient up, out of its section.
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Move ingredient 4 up: crushed tomatoes",
      }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: "Move ingredient 4 up: crushed tomatoes",
        }),
      ).toHaveFocus(),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain(
        "Moved crushed tomatoes up to ingredient 4, in For the dough.",
      ),
    );

    // Enter on the focused button moves it again.
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: "Move ingredient 3 up: crushed tomatoes",
        }),
      ).toHaveFocus(),
    );
    await expect(args.onIngredientsChange).toHaveBeenLastCalledWith([
      SECTIONED[0],
      SECTIONED[1],
      SECTIONED[2],
      SECTIONED[5],
      SECTIONED[3],
      SECTIONED[4],
      SECTIONED[6],
      SECTIONED[7],
    ]);
  },
};
