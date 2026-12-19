import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Mail, Trash2 } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";

import { Button } from "../../src";

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "link",
  "destructive",
] as const;
const SIZES = ["sm", "default", "lg"] as const;

const meta = {
  title: "Primitives/Button",
  component: Button,
  args: {
    children: "Save recipe",
    onClick: fn(),
  },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
    size: { control: "radio", options: [...SIZES, "icon"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
    loadingText: { control: "text" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Primary action control. Not for navigation: use `ButtonLink` for links styled as buttons. Every size meets the WCAG 2.2 24px target minimum; icon-only buttons need an `aria-label`.",
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant[0].toUpperCase() + variant.slice(1)}
        </Button>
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
            <Button key={size} {...args} variant={variant} size={size}>
              {size === "default"
                ? "Default"
                : size === "sm"
                  ? "Small"
                  : "Large"}
            </Button>
          ))}
          <Button
            {...args}
            variant={variant}
            size="icon"
            aria-label="Email recipe"
          >
            <Mail />
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}>
        <Mail /> Email recipe
      </Button>
      <Button {...args} variant="secondary">
        Continue <ArrowRight />
      </Button>
      <Button {...args} variant="destructive">
        <Trash2 /> Delete
      </Button>
    </div>
  ),
};

export const IconOnly: Story = {
  args: {
    size: "icon",
    variant: "outline",
    "aria-label": "Email recipe",
    children: <Mail />,
  },
  play: async ({ canvas }) => {
    // The accessible name comes from aria-label; the icon is decorative.
    await expect(
      canvas.getByRole("button", { name: "Email recipe" }),
    ).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Save recipe" });
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: { loading: true, loadingText: "Saving…" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Saving…" });
    // Stays focusable so keyboard users keep their place mid-submit.
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveAttribute("aria-disabled", "true");
    await expect(button).not.toBeDisabled();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const LongLabel: Story = {
  args: {
    children: "Add every ingredient from this recipe to my shopping list",
  },
  render: (args) => (
    <div className="max-w-xs">
      <Button {...args} />
    </div>
  ),
};

export const KeyboardActivation: Story = {
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Save recipe" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};
