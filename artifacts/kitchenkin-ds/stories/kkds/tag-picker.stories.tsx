import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { formatTagLabel, TagPicker, type TagPickerProps } from "../../src";
import { CUISINES } from "../fixtures";

const FEW = [
  { value: "WEEKNIGHT", label: "Weeknight" },
  { value: "ONE_POT", label: "One pot" },
  { value: "SPICY", label: "Spicy" },
];

const MANY = CUISINES.map((label) => ({ value: label.toUpperCase(), label }));

/** Raw tag codes from the data layer, labelled with `formatTagLabel`. */
const RAW_TAGS = [
  "GLUTEN_FREE",
  "VEGAN",
  "OnePot",
  "kid_friendly",
  "BREAKFAST",
  "DESSERT",
];
const FORMATTED = RAW_TAGS.map((value) => ({
  value,
  label: formatTagLabel(value),
}));

/** Keeps the selection in state and shows it, so the controls stay live. */
function Controlled(props: TagPickerProps) {
  const [value, setValue] = React.useState<string[]>(
    props.value ?? props.defaultValue ?? [],
  );
  return (
    <div className="max-w-xl space-y-2">
      <TagPicker
        {...props}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          props.onValueChange?.(next);
        }}
      />
      <p className="text-xs text-muted-foreground">
        Selected: {value.join(", ") || "none"}
      </p>
    </div>
  );
}

const meta = {
  title: "KitchenKin/TagPicker",
  component: TagPicker,
  args: {
    legend: "Tags",
    options: FEW,
    value: [],
    onValueChange: fn(),
  },
  argTypes: {
    legend: { control: "text" },
    description: { control: "text" },
    disabled: { control: "boolean" },
    name: { control: "text" },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          "Multi-select of tags as toggle chips. One group named by the visible legend; the chips are one tab stop (Arrow keys move, Space toggles). Selected chips have `aria-pressed`, a check mark, and a filled style, so selection is not colour-only. For long or searchable lists use `Combobox` with `multiple`.",
      },
    },
  },
} satisfies Meta<typeof TagPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const FewOptions: Story = {
  args: { description: "Pick everything that applies." },
};

export const ManyOptions: Story = {
  args: {
    legend: "Cuisines",
    options: MANY,
    description: "Choose up to three.",
  },
};

export const Preselected: Story = {
  args: { value: ["WEEKNIGHT", "SPICY"] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Weeknight" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      canvas.getByRole("button", { name: "One pot" }),
    ).toHaveAttribute("aria-pressed", "false");
  },
};

export const FormattedTagLabels: Story = {
  args: { legend: "Tags", options: FORMATTED, value: ["GLUTEN_FREE"] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: formatTagLabel("GLUTEN_FREE") }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      canvas.getByRole("button", { name: formatTagLabel("OnePot") }),
    ).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: ["SPICY"] },
};

export const KeyboardSelection: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Tags" }),
    ).toBeInTheDocument();

    // One tab stop: Tab lands on the first chip, Arrow keys move, Space toggles.
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Weeknight" }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: "One pot" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight} ");
    await expect(canvas.getByRole("button", { name: "Spicy" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["SPICY"]);

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft} ");
    await expect(
      canvas.getByRole("button", { name: "Weeknight" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      "SPICY",
      "WEEKNIGHT",
    ]);
  },
};

export const SubmitsWithNativeForms: Story = {
  args: { name: "tags", value: ["ONE_POT"] },
  render: (args) => (
    <form aria-label="Recipe tags">
      <Controlled {...args} />
    </form>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Spicy" }));
    const data = new FormData(canvasElement.querySelector("form")!);
    await expect(data.getAll("tags")).toEqual(["ONE_POT", "SPICY"]);
  },
};
