import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  FavoriteButton,
  LoadMore,
  RecipeSearchBar,
  ServingsStepper,
  TagPicker,
} from "../../src";
import { TAG_OPTIONS } from "../fixtures";

const meta = {
  title: "KitchenKin/Controls",
  component: FavoriteButton,
  args: { recipeTitle: "Pasta Carbonara" },
  parameters: {
    docs: {
      description: {
        component:
          "FavoriteButton, ServingsStepper, TagPicker, LoadMore and RecipeSearchBar.",
      },
    },
  },
} satisfies Meta<typeof FavoriteButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Favorite: Story = {
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole("switch", {
      name: "Save Pasta Carbonara to favorites",
    });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-checked", "true");
  },
};

export const FavoriteWithLabel: Story = {
  args: { showLabel: true, defaultPressed: true },
};

export const Stepper: Story = {
  render: () => <ServingsStepper defaultValue={1} max={12} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Decrease servings" }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await expect(
      canvas.getByRole("slider", { name: "Servings" }),
    ).toHaveAttribute("aria-valuenow", "2");
  },
};

export const Tags: Story = {
  render: () => (
    <TagPicker
      legend="Tags"
      description="Pick any that fit."
      options={TAG_OPTIONS}
      defaultValue={["WEEKNIGHT"]}
    />
  ),
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole("checkbox", { name: "Vegan" });
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-checked", "true");
  },
};

export const LoadMoreStory: Story = {
  name: "LoadMore",
  render: () => (
    <View style={{ gap: 8 }}>
      <LoadMore hasMore onLoadMore={fn()} />
      <LoadMore hasMore loading onLoadMore={fn()} />
      <LoadMore
        hasMore={false}
        onLoadMore={fn()}
        endMessage="That's every recipe."
      />
    </View>
  ),
};

function SearchDemo() {
  const [value, setValue] = React.useState("");
  return (
    <View style={{ maxWidth: 420 }}>
      <RecipeSearchBar value={value} onValueChange={setValue} />
    </View>
  );
}

export const Search: Story = {
  render: () => <SearchDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Search recipes"), "curry");
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(canvas.getByLabelText("Search recipes")).toHaveValue("");
  },
};
