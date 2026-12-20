import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Separator } from "../../src";

const meta = {
  title: "Primitives/Separator",
  component: Separator,
  args: {
    orientation: "horizontal",
  },
  argTypes: {
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A thin rule between groups of content, exposed as `role="separator"` with `aria-orientation`. Vertical separators stretch to the height of a flex row.',
      },
    },
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div
      className={
        args.orientation === "vertical"
          ? "flex h-6 items-center gap-4 text-sm"
          : "max-w-md"
      }
      style={args.orientation === "vertical" ? { height: "1.5rem" } : undefined}
    >
      <span className="text-sm">Ingredients</span>
      <Separator
        {...args}
        className={args.orientation === "vertical" ? undefined : "my-4"}
      />
      <span className="text-sm">Method</span>
    </div>
  ),
};

export const Horizontal: Story = {
  render: (args) => (
    <div className="max-w-md">
      <div className="grid gap-1">
        <p className="font-medium">Pasta Carbonara</p>
        <p className="text-sm text-muted-foreground">
          A classic Roman pasta dish.
        </p>
      </div>
      <Separator
        {...args}
        orientation="horizontal"
        className="my-4"
        style={{ margin: "1rem 0" }}
      />
      <p className="text-sm">Serves 4 · 30 minutes · Easy</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const separator = canvas.getByRole("separator");
    await expect(separator).toHaveAttribute("aria-orientation", "horizontal");
    await expect(separator.getBoundingClientRect().height).toBe(1);
  },
};

export const Vertical: Story = {
  render: (args) => (
    <div
      className="flex items-center gap-4 text-sm"
      style={{ height: "1.25rem" }}
    >
      <span>Recipes</span>
      <Separator {...args} orientation="vertical" />
      <span>Collections</span>
      <Separator {...args} orientation="vertical" />
      <span>Shopping list</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const separators = canvas.getAllByRole("separator");
    await expect(separators).toHaveLength(2);
    for (const separator of separators) {
      await expect(separator).toHaveAttribute("aria-orientation", "vertical");
      const { width, height } = separator.getBoundingClientRect();
      await expect(width).toBe(1);
      await expect(height).toBeGreaterThan(10);
    }
  },
};

/** Both orientations together, as in a card footer with a stats row. */
export const Combined: Story = {
  render: () => (
    <div className="max-w-md rounded-xl border p-6">
      <p className="font-medium">Weeknight dinners</p>
      <p className="text-sm text-muted-foreground">
        12 recipes · updated today
      </p>
      <Separator className="my-4" style={{ margin: "1rem 0" }} />
      <div
        className="flex items-center gap-4 text-sm"
        style={{ height: "1.25rem" }}
      >
        <span>4 vegan</span>
        <Separator orientation="vertical" />
        <span>7 under 30 min</span>
        <Separator orientation="vertical" />
        <span>2 desserts</span>
      </div>
    </div>
  ),
};
