import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { RecipeSearchBar, type RecipeSearchBarProps } from "../../src";
import { RECIPES } from "../fixtures";

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

/** Keeps the query in state and announces a live result count. */
function SearchHarness(props: RecipeSearchBarProps) {
  const [value, setValue] = React.useState(props.value);
  const q = value.trim().toLowerCase();
  const matches = RECIPES.filter((r) => r.title.toLowerCase().includes(q));
  return (
    <div className="max-w-md space-y-3">
      <RecipeSearchBar
        {...props}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          props.onValueChange(next);
        }}
        statusMessage={
          q
            ? `${matches.length} ${matches.length === 1 ? "recipe" : "recipes"} found`
            : ""
        }
      />
      {q && (
        <ul className="list-disc pl-5 text-sm">
          {matches.map((r) => (
            <li key={r.id}>{r.title}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

const meta = {
  title: "KitchenKin/RecipeSearchBar",
  component: RecipeSearchBar,
  args: {
    value: "",
    onValueChange: fn(),
    onClear: fn(),
    placeholder: "Search recipes…",
    ariaLabel: "Search recipes",
  },
  argTypes: {
    value: { control: "text" },
    placeholder: { control: "text" },
    ariaLabel: { control: "text" },
    statusMessage: { control: "text" },
  },
  render: (args) => (
    <div className="max-w-md">
      <RecipeSearchBar {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'A controlled search input with a Search icon and an inline clear button once there is a value. `type="search"` with an accessible name (default "Search recipes"); Escape clears; the clear button returns focus to the input. Pass `onSubmit` for a `role="search"` landmark and `statusMessage` to announce result counts.',
      },
    },
  },
} satisfies Meta<typeof RecipeSearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => <SearchHarness {...args} />,
};

export const Empty: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("searchbox", { name: "Search recipes" }),
    ).toHaveValue("");
    // No clear button until there is something to clear.
    await expect(
      canvas.queryByRole("button", { name: "Clear search" }),
    ).toBeNull();
  },
};

export const WithValue: Story = {
  args: { value: "chicken pasta" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("searchbox")).toHaveValue("chicken pasta");
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeVisible();
  },
};

export const CustomPlaceholderAndLabel: Story = {
  args: {
    placeholder: "Try 'pasta', 'vegan', or 'quick dinner'…",
    ariaLabel: "Search recipes, ingredients, or cuisines",
  },
};

export const Controlled: Story = {
  render: (args) => <SearchHarness {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox", { name: "Search recipes" });

    await userEvent.type(input, "cake");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("cake");
    await expect(args.onValueChange).toHaveBeenCalledTimes(4);
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("1 recipe found"),
    );

    // The clear button clears and returns focus to the input.
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith("");
    await expect(args.onClear).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(input).toHaveFocus());
    await expect(input).toHaveValue("");
    await expect(
      canvas.queryByRole("button", { name: "Clear search" }),
    ).toBeNull();
  },
};

export const EscapeClears: Story = {
  render: (args) => <SearchHarness {...args} value="carbonara" />,
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("searchbox");
    input.focus();
    await userEvent.keyboard("{Escape}");
    await expect(input).toHaveValue("");
    await expect(input).toHaveFocus();
    await expect(args.onClear).toHaveBeenCalledTimes(1);
  },
};

export const SearchLandmark: Story = {
  args: { onSubmit: fn() },
  render: (args) => <SearchHarness {...args} />,
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("search")).toBeInTheDocument();
    await userEvent.type(canvas.getByRole("searchbox"), "curry{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("curry");
  },
};
