import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bold, Italic, LayoutGrid, Underline } from "lucide-react";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import { Toggle } from "../../src";

const VARIANTS = ["default", "outline"] as const;
const SIZES = ["sm", "default", "lg"] as const;

const meta = {
  title: "Primitives/Toggle",
  component: Toggle,
  args: {
    children: "Metric units",
    variant: "outline",
    size: "default",
    onPressedChange: fn(),
  },
  argTypes: {
    variant: { control: "radio", options: VARIANTS },
    size: { control: "radio", options: SIZES },
    defaultPressed: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Two-state pressed button (`aria-pressed`) for view modes and formatting. Not a form preference (use `Switch`) or an action (use `Button`). Icon-only toggles need an `aria-label`; keep the label constant and let the pressed state carry the meaning.",
      },
    },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          <Toggle {...args} variant={variant}>
            {variant === "default" ? "Default" : "Outline"}
          </Toggle>
          <Toggle {...args} variant={variant} defaultPressed>
            {variant === "default" ? "Default" : "Outline"}, pressed
          </Toggle>
          <Toggle {...args} variant={variant} disabled>
            {variant === "default" ? "Default" : "Outline"}, disabled
          </Toggle>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          {SIZES.map((size) => (
            <React.Fragment key={size}>
              <Toggle {...args} variant={variant} size={size}>
                {size === "default"
                  ? "Default"
                  : size === "sm"
                    ? "Small"
                    : "Large"}
              </Toggle>
              <Toggle
                {...args}
                variant={variant}
                size={size}
                aria-label={`Bold (${size})`}
              >
                <Bold />
              </Toggle>
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const IconOnly: Story = {
  args: { "aria-label": "Grid view", children: <LayoutGrid /> },
  play: async ({ canvas }) => {
    // The name stays constant; aria-pressed carries the state.
    const toggle = canvas.getByRole("button", { name: "Grid view" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveAccessibleName("Grid view");
  },
};

export const WithIconAndText: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle {...args}>
        <LayoutGrid data-icon="inline-start" /> Grid view
      </Toggle>
      <Toggle {...args} defaultPressed>
        <Italic data-icon="inline-start" /> Show tips
      </Toggle>
    </div>
  ),
};

export const Pressed: Story = {
  args: { defaultPressed: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Metric units" }),
    ).toHaveAttribute("aria-pressed", "true");
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("button", { name: "Metric units" });
    await expect(toggle).toBeDisabled();
    await userEvent.click(toggle, { pointerEventsCheck: 0 });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).not.toHaveBeenCalled();
  },
};

export const KeyboardToggle: Story = {
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("button", { name: "Metric units" });
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{Enter}");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).toHaveBeenCalledTimes(2);
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [pressed, setPressed] = React.useState(false);
    return (
      <div className="flex flex-col items-start gap-3">
        <Toggle
          {...args}
          pressed={pressed}
          onPressedChange={(next, details) => {
            setPressed(next);
            args.onPressedChange?.(next, details);
          }}
        />
        <p className="text-sm text-muted-foreground" data-testid="status">
          Showing quantities in {pressed ? "grams" : "cups"}.
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Metric units" }));
    await expect(canvas.getByTestId("status")).toHaveTextContent("grams");
  },
};

export const FormattingToolbar: Story = {
  render: (args) => (
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex items-center gap-1"
    >
      <Toggle {...args} size="sm" aria-label="Bold" defaultPressed>
        <Bold />
      </Toggle>
      <Toggle {...args} size="sm" aria-label="Italic">
        <Italic />
      </Toggle>
      <Toggle {...args} size="sm" aria-label="Underline">
        <Underline />
      </Toggle>
    </div>
  ),
};

export const LongLabel: Story = {
  args: { children: "Show nutrition information for every serving" },
  render: (args) => (
    <div className="max-w-xs">
      <Toggle {...args} />
    </div>
  ),
};
