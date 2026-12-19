import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { FavoriteButton } from "../../src";
import { RECIPE_DETAIL } from "../fixtures";

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

const meta = {
  title: "KitchenKin/FavoriteButton",
  component: FavoriteButton,
  args: {
    recipeTitle: "Pasta Carbonara",
    onPressedChange: fn(),
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "default"] },
    showLabel: { control: "boolean" },
    visibleLabel: { control: "text" },
    label: { control: "text" },
    defaultPressed: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Heart toggle that saves a recipe to favorites, with optimistic updates. The accessible name stays constant ("Save {title} to favorites") and `aria-pressed` carries the state; saved is a filled heart, not colour alone. Outcomes are announced in a polite live region.',
      },
    },
  },
} satisfies Meta<typeof FavoriteButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <FavoriteButton {...args} recipeTitle="Pasta Carbonara" />
      <FavoriteButton
        {...args}
        recipeTitle="Mango Avocado Salad"
        defaultPressed
      />
      <FavoriteButton {...args} recipeTitle="Chocolate Lava Cake" disabled />
      <FavoriteButton
        {...args}
        recipeTitle="Chickpea Curry"
        defaultPressed
        disabled
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Save Pasta Carbonara to favorites" }),
    ).toHaveAttribute("aria-pressed", "false");
    await expect(
      canvas.getByRole("button", {
        name: "Save Mango Avocado Salad to favorites",
      }),
    ).toHaveAttribute("aria-pressed", "true");
  },
};

export const Saved: Story = {
  args: { defaultPressed: true },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <FavoriteButton {...args} size="sm" />
        <FavoriteButton {...args} size="default" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <FavoriteButton {...args} size="sm" showLabel />
        <FavoriteButton {...args} size="default" showLabel defaultPressed />
      </div>
    </div>
  ),
};

export const WithVisibleLabel: Story = {
  args: { showLabel: true, size: "default" },
  play: async ({ canvas }) => {
    // The name starts with the visible text and includes the recipe title.
    const button = canvas.getByRole("button", {
      name: "Favorite Pasta Carbonara",
    });
    await expect(button).toHaveTextContent("Favorite");
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    // Never flips to "Favorited": the state is aria-pressed only.
    await expect(button).toHaveAccessibleName("Favorite Pasta Carbonara");
  },
};

/**
 * FavoriteButton has no count prop: show the total beside it as plain text.
 * The count is outside the button so the button's name stays constant.
 */
export const WithCount: Story = {
  args: { recipeTitle: RECIPE_DETAIL.title, size: "default", showLabel: true },
  render: (args) => (
    <div className="flex items-center gap-2">
      <FavoriteButton {...args} />
      <span className="text-sm text-muted-foreground tabular-nums">
        {RECIPE_DETAIL.favoriteCount} saves
      </span>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", {
      name: "Save Pasta Carbonara to favorites",
    });
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onPressedChange).not.toHaveBeenCalled();
  },
};

export const ToggleWithClickAndSpace: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: /Pasta Carbonara/ });
    await expect(button).toHaveAccessibleName(
      "Save Pasta Carbonara to favorites",
    );
    await expect(button).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(args.onPressedChange).toHaveBeenLastCalledWith(true);
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Saved to favorites"),
    );

    // Keyboard: Space toggles it back. The name does not change.
    button.blur();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).toHaveBeenLastCalledWith(false);
    await expect(button).toHaveAccessibleName(
      "Save Pasta Carbonara to favorites",
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Removed from favorites"),
    );
  },
};

export const FailedSave: Story = {
  args: {
    recipeTitle: "Chocolate Lava Cake",
    onPressedChange: fn(
      () =>
        new Promise<void>((_, reject) =>
          setTimeout(() => reject(new Error("offline")), 50),
        ),
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", {
      name: "Save Chocolate Lava Cake to favorites",
    });
    await userEvent.click(button);
    // Optimistic: flips immediately, then reverts and announces the failure.
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await waitFor(() =>
      expect(button).toHaveAttribute("aria-pressed", "false"),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Couldn't update favorites"),
    );
  },
};
