import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ServingsStepper, type ServingsStepperProps } from "../../src";

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

/** Keeps the value in state so the controls and the buttons stay in sync. */
function Controlled(props: ServingsStepperProps) {
  const [value, setValue] = React.useState(
    props.value ?? props.defaultValue ?? 4,
  );
  return (
    <ServingsStepper
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        props.onValueChange?.(next);
      }}
    />
  );
}

const meta = {
  title: "KitchenKin/ServingsStepper",
  component: ServingsStepper,
  args: {
    value: 4,
    min: 1,
    max: 12,
    label: "Servings",
    onValueChange: fn(),
  },
  argTypes: {
    value: { control: "number" },
    min: { control: "number" },
    max: { control: "number" },
    label: { control: "text" },
    hideLabel: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  render: (args) => <Controlled key={args.value} {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'A number field with − / + buttons for choosing servings. Typing, Arrow Up/Down, and Home/End work on the input; the buttons are named "Decrease servings" / "Increase servings" and their changes are announced politely ("6 servings"). The buttons disable at `min` and `max`.',
      },
    },
  },
} satisfies Meta<typeof ServingsStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const IncrementAndDecrement: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Servings" });
    await expect(input).toHaveValue("4");

    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await expect(input).toHaveValue("5");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(5);
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("5 servings"),
    );

    await userEvent.click(
      canvas.getByRole("button", { name: "Decrease servings" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Decrease servings" }),
    );
    await expect(input).toHaveValue("3");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(3);
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("3 servings"),
    );
  },
};

export const KeyboardOnInput: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("textbox", { name: "Servings" });
    input.focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(input).toHaveValue("5");
    await userEvent.keyboard("{End}");
    await expect(input).toHaveValue("12");
    await userEvent.keyboard("{Home}");
    await expect(input).toHaveValue("1");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(1);
  },
};

export const AtMinimum: Story = {
  args: { value: 1 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const decrease = canvas.getByRole("button", { name: "Decrease servings" });
    await expect(decrease).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Increase servings" }),
    ).toBeEnabled();
    // The announcement uses the singular.
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase servings" }),
    );
    await userEvent.click(decrease);
    await waitFor(() => expect(liveText(canvasElement)).toContain("1 serving"));
  },
};

export const AtMaximum: Story = {
  args: { value: 12 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Increase servings" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Decrease servings" }),
    ).toBeEnabled();
  },
};

export const HiddenLabel: Story = {
  args: { hideLabel: true },
  play: async ({ canvas }) => {
    // Visually hidden but still the input's accessible name.
    await expect(
      canvas.getByRole("textbox", { name: "Servings" }),
    ).toBeInTheDocument();
  },
};

export const CustomLabel: Story = {
  args: {
    label: "Portions",
    value: 2,
    formatAnnouncement: (n: number) =>
      `${n} ${n === 1 ? "portion" : "portions"}`,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Increase portions" }),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("3 portions"),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
