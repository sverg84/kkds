import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  LayoutGrid,
  List,
} from "lucide-react";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import { Button, ToggleGroup, ToggleGroupItem } from "../../src";

const VARIANTS = ["default", "outline"] as const;
const SIZES = ["sm", "default", "lg"] as const;
const MEALS = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"] as const;

const meta = {
  title: "Primitives/ToggleGroup",
  component: ToggleGroup,
  args: {
    "aria-label": "Meals",
    variant: "outline",
    size: "default",
    onValueChange: fn(),
  },
  argTypes: {
    variant: { control: "radio", options: VARIANTS },
    size: { control: "radio", options: SIZES },
    multiple: { control: "boolean" },
    disabled: { control: "boolean" },
    loopFocus: { control: "boolean" },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
  },
  render: (args) => (
    <ToggleGroup {...args}>
      {MEALS.map((meal) => (
        <ToggleGroupItem key={meal} value={meal.toLowerCase()}>
          {meal}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "A set of related toggles with one tab stop. Tab into the group once, Arrow keys move between items, Space/Enter toggles. Single choice by default; pass `multiple` for several. Name the group with `aria-label` / `aria-labelledby`; `variant` and `size` flow from the group to its items.",
      },
    },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SingleChoice: Story = {
  args: { "aria-label": "Text alignment", defaultValue: ["left"] },
  render: (args) => (
    <ToggleGroup {...args}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenter />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRight />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvas, args }) => {
    const left = canvas.getByRole("button", { name: "Align left" });
    const right = canvas.getByRole("button", { name: "Align right" });
    await expect(left).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(right);
    // Single mode: pressing one releases the other.
    await expect(right).toHaveAttribute("aria-pressed", "true");
    await expect(left).toHaveAttribute("aria-pressed", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      ["right"],
      expect.anything(),
    );
  },
};

export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["dinner"] },
  play: async ({ canvas }) => {
    const lunch = canvas.getByRole("button", { name: "Lunch" });
    const dinner = canvas.getByRole("button", { name: "Dinner" });
    await userEvent.click(lunch);
    await expect(lunch).toHaveAttribute("aria-pressed", "true");
    await expect(dinner).toHaveAttribute("aria-pressed", "true");
  },
};

export const RovingFocus: Story = {
  args: { multiple: true },
  render: (args) => (
    <div className="flex flex-col items-start gap-4">
      <ToggleGroup {...args}>
        {MEALS.map((meal) => (
          <ToggleGroupItem key={meal} value={meal.toLowerCase()}>
            {meal}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button variant="outline">Next field</Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const item = (name: string) => canvas.getByRole("button", { name });

    // One tab stop: Tab lands on the first item.
    await userEvent.tab();
    await expect(item("Breakfast")).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Lunch")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(item("Dinner")).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(item("Lunch")).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(item("Dessert")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(item("Breakfast")).toHaveFocus();

    // Space and Enter toggle the focused item.
    await userEvent.keyboard("{ArrowRight}");
    await userEvent.keyboard(" ");
    await expect(item("Lunch")).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{ArrowRight}{Enter}");
    await expect(item("Dinner")).toHaveAttribute("aria-pressed", "true");

    // Tab leaves the group instead of visiting every item.
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Next field" }),
    ).toHaveFocus();

    // Shift+Tab returns to the last focused item, not the first.
    await userEvent.tab({ shift: true });
    await expect(item("Dinner")).toHaveFocus();
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <ToggleGroup
          key={variant}
          {...args}
          aria-label={`Meals (${variant})`}
          variant={variant}
          multiple
          defaultValue={["lunch"]}
        >
          {MEALS.slice(0, 3).map((meal) => (
            <ToggleGroupItem key={meal} value={meal.toLowerCase()}>
              {meal}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <ToggleGroup
          key={size}
          {...args}
          aria-label={`View (${size})`}
          size={size}
          defaultValue={["grid"]}
        >
          <ToggleGroupItem value="grid" aria-label="Grid view">
            <LayoutGrid />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List view">
            <List />
          </ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: ["lunch"] },
  play: async ({ canvas }) => {
    for (const meal of MEALS) {
      await expect(canvas.getByRole("button", { name: meal })).toBeDisabled();
    }
  },
};

export const DisabledItem: Story = {
  render: (args) => (
    <ToggleGroup {...args}>
      <ToggleGroupItem value="breakfast">Breakfast</ToggleGroupItem>
      <ToggleGroupItem value="lunch" disabled>
        Lunch
      </ToggleGroupItem>
      <ToggleGroupItem value="dinner">Dinner</ToggleGroupItem>
    </ToggleGroup>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Breakfast" }),
    ).toHaveFocus();
    // Arrow keys skip the disabled item.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: "Dinner" })).toHaveFocus();
  },
};

export const Vertical: Story = {
  args: { orientation: "vertical", className: "flex-col items-stretch" },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Breakfast" }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("button", { name: "Lunch" })).toHaveFocus();
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = React.useState<string[]>(["grid"]);
    return (
      <div className="flex flex-col items-start gap-3">
        <ToggleGroup
          {...args}
          aria-label="Recipe layout"
          value={value}
          onValueChange={(next, details) => {
            setValue(next);
            args.onValueChange?.(next, details);
          }}
        >
          <ToggleGroupItem value="grid">
            <LayoutGrid data-icon="inline-start" /> Grid
          </ToggleGroupItem>
          <ToggleGroupItem value="list">
            <List data-icon="inline-start" /> List
          </ToggleGroupItem>
        </ToggleGroup>
        <p className="text-sm text-muted-foreground" data-testid="status">
          Layout: {value[0] ?? "none"}
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "List" }));
    await expect(canvas.getByTestId("status")).toHaveTextContent(
      "Layout: list",
    );
  },
};

export const ManyItemsWrap: Story = {
  args: { multiple: true, size: "sm", "aria-label": "Cuisines" },
  render: (args) => (
    <div className="max-w-sm">
      <ToggleGroup {...args} defaultValue={["thai", "italian"]}>
        {[
          "American",
          "Chinese",
          "French",
          "Greek",
          "Indian",
          "Italian",
          "Japanese",
          "Korean",
          "Mexican",
          "Thai",
          "Vietnamese",
        ].map((c) => (
          <ToggleGroupItem key={c} value={c.toLowerCase()}>
            {c}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  ),
};
