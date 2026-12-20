import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Flame, Leaf } from "lucide-react";
import { expect } from "storybook/test";

import { Badge } from "../../src";

const VARIANTS = ["default", "secondary", "outline", "destructive"] as const;

const meta = {
  title: "Primitives/Badge",
  component: Badge,
  args: {
    children: "Vegan",
    variant: "default",
  },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Short, non-interactive status or category label. Badges never wrap. For recipe tags, allergens and dietary labels prefer the KitchenKin badges (`CategoryBadge`, `AllergenBadge`, `DietaryBadge`). Don't rely on color alone: the text must carry the meaning.",
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {VARIANTS.map((variant) => (
        <Badge key={variant} {...args} variant={variant}>
          {variant[0].toUpperCase() + variant.slice(1)}
        </Badge>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge {...args} variant="secondary" className="gap-1">
        <Leaf className="size-3" aria-hidden /> Vegan
      </Badge>
      <Badge {...args} variant="outline" className="gap-1">
        <Check className="size-3" aria-hidden /> Tested
      </Badge>
      <Badge {...args} variant="destructive" className="gap-1">
        <Flame className="size-3" aria-hidden /> Very spicy
      </Badge>
    </div>
  ),
};

/** Badges are labels, not controls: no role and not in the tab order. */
export const InContext: Story = {
  render: (args) => (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      Pasta Carbonara
      <Badge {...args} variant="secondary">
        Italian
      </Badge>
      <Badge {...args} variant="outline">
        30 min
      </Badge>
    </p>
  ),
  play: async ({ canvas }) => {
    const badge = canvas.getByText("Italian");
    await expect(badge.tagName).toBe("SPAN");
    await expect(badge).not.toHaveAttribute("tabindex");
  },
};

/** `render` swaps the element, e.g. a link that filters by tag. */
export const AsLink: Story = {
  args: {
    variant: "outline",
    render: <a href="#tag-italian" />,
    children: "#italian",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "#italian" }),
    ).toHaveAttribute("href", "#tag-italian");
  },
};

export const LongLabel: Story = {
  args: { children: "Gluten free on request" },
  render: (args) => (
    <div
      className="flex flex-col items-start gap-2"
      style={{ maxWidth: "8rem" }}
    >
      {VARIANTS.map((variant) => (
        <Badge key={variant} {...args} variant={variant} />
      ))}
    </div>
  ),
};
