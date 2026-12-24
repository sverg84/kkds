import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, userEvent, within } from "storybook/test";
import {
  IngredientList,
  RecipeSteps,
  SectionHeading,
  ServingsStepper,
} from "../../src";
import { INGREDIENTS, STEPS } from "../fixtures";

const meta = {
  title: "KitchenKin/Ingredients and steps",
  component: IngredientList,
  args: { ingredients: INGREDIENTS, title: "Ingredients" },
} satisfies Meta<typeof IngredientList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ingredients: Story = {};

export const Checkable: Story = {
  args: { checkable: true },
  play: async ({ canvasElement }) => {
    const row = within(canvasElement).getByRole("checkbox", {
      name: "400 g spaghetti",
    });
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-checked", "true");
  },
};

function ScaledDemo() {
  const [servings, setServings] = React.useState(4);
  return (
    <View style={{ gap: 16, maxWidth: 420 }}>
      <SectionHeading
        trailing={
          <ServingsStepper
            value={servings}
            onValueChange={setServings}
            hideLabel
          />
        }
      >
        Ingredients
      </SectionHeading>
      <IngredientList ingredients={INGREDIENTS} scale={servings / 4} />
    </View>
  );
}

export const ScaledWithStepper: Story = {
  render: () => <ScaledDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await expect(canvas.getByLabelText("800 g spaghetti")).toBeInTheDocument();
  },
};

export const Steps: Story = {
  render: () => <RecipeSteps title="Instructions" steps={STEPS} />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText(/^Step 2: Crisp the guanciale/),
    ).toBeInTheDocument();
  },
};
