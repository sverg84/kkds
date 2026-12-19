import type * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BookOpen, Carrot, MessageSquare } from "lucide-react";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { INGREDIENTS, STEPS } from "../fixtures";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../src";

type TabsVariant = "default" | "line";

const PANEL = "rounded-md border p-4 text-sm";

function RecipeTabs({
  variant = "default",
  activateOnFocus,
  ...props
}: React.ComponentProps<typeof Tabs> & {
  variant?: TabsVariant;
  activateOnFocus?: boolean;
}) {
  return (
    <Tabs defaultValue="ingredients" {...props}>
      <TabsList
        aria-label="Recipe sections"
        variant={variant}
        activateOnFocus={activateOnFocus}
      >
        <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
        <TabsTrigger value="method">Method</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
      </TabsList>
      <TabsContent value="ingredients" className={PANEL}>
        <ul className="grid gap-1">
          {INGREDIENTS.slice(0, 4).map((item) => (
            <li key={item.id}>
              {[item.quantity, item.unit, item.name].filter(Boolean).join(" ")}
            </li>
          ))}
        </ul>
      </TabsContent>
      <TabsContent value="method" className={PANEL}>
        <ol className="grid gap-1">
          {STEPS.slice(0, 3).map((step) => (
            <li key={step.step}>{step.instruction}</li>
          ))}
        </ol>
      </TabsContent>
      <TabsContent value="reviews" className={PANEL}>
        “Silky and rich. I added extra pepper.” · 5 stars
      </TabsContent>
    </Tabs>
  );
}

const meta = {
  title: "Primitives/Tabs",
  component: RecipeTabs,
  args: {
    orientation: "horizontal",
    variant: "default",
    activateOnFocus: true,
    onValueChange: fn(),
  },
  argTypes: {
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    variant: { control: "radio", options: ["default", "line"] },
    activateOnFocus: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Switch between panels of related content. One tab stop for the whole list (roving tabindex); arrow keys move between tabs and select them (automatic activation). Pass `activateOnFocus={false}` to `TabsList` for manual activation when a panel is slow to show. Name the list with `aria-label` when there's no visible heading.",
      },
    },
  },
} satisfies Meta<typeof RecipeTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Line: Story = {
  args: { variant: "line" },
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("tablist", { name: "Recipe sections" });
    await expect(list).toHaveAttribute("aria-orientation", "vertical");

    await userEvent.tab();
    await expect(
      canvas.getByRole("tab", { name: "Ingredients" }),
    ).toHaveFocus();
    // Vertical lists move with Up/Down.
    await userEvent.keyboard("{ArrowDown}");
    const method = canvas.getByRole("tab", { name: "Method" });
    await expect(method).toHaveFocus();
    await expect(method).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowUp}");
    await expect(
      canvas.getByRole("tab", { name: "Ingredients" }),
    ).toHaveAttribute("aria-selected", "true");
  },
};

export const VerticalLine: Story = {
  args: { orientation: "vertical", variant: "line" },
};

/**
 * Roving tabindex: one tab stop, arrows move and select, focus wraps, Home and
 * End jump to the ends, and Tab leaves the list for the active panel.
 */
export const KeyboardRoving: Story = {
  play: async ({ canvas, args }) => {
    const ingredients = canvas.getByRole("tab", { name: "Ingredients" });
    const method = canvas.getByRole("tab", { name: "Method" });
    const reviews = canvas.getByRole("tab", { name: "Reviews" });

    await expect(ingredients).toHaveAttribute("aria-selected", "true");
    await expect(method).toHaveAttribute("tabindex", "-1");
    await expect(reviews).toHaveAttribute("tabindex", "-1");

    await userEvent.tab();
    await expect(ingredients).toHaveFocus();

    await userEvent.keyboard("{ArrowRight}");
    await expect(method).toHaveFocus();
    await expect(method).toHaveAttribute("aria-selected", "true");
    await expect(ingredients).toHaveAttribute("aria-selected", "false");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      "method",
      expect.anything(),
    );

    // The previous panel is hidden once the switch settles.
    await waitFor(() =>
      expect(canvas.getAllByRole("tabpanel")).toHaveLength(1),
    );
    const panel = canvas.getByRole("tabpanel");
    await expect(panel).toHaveAccessibleName("Method");
    await expect(method).toHaveAttribute("aria-controls", panel.id);

    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    // Wraps from the last tab back to the first.
    await expect(ingredients).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(reviews).toHaveFocus();
    await expect(reviews).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Home}");
    await expect(ingredients).toHaveFocus();

    await userEvent.tab({ shift: true });
    await expect(ingredients).not.toHaveFocus();
  },
};

/** Manual activation: arrows only move focus; Enter or Space selects. */
export const ManualActivation: Story = {
  args: { activateOnFocus: false },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    const method = canvas.getByRole("tab", { name: "Method" });
    await expect(method).toHaveFocus();
    await expect(method).toHaveAttribute("aria-selected", "false");
    await userEvent.keyboard("{Enter}");
    await expect(method).toHaveAttribute("aria-selected", "true");
    await waitFor(() =>
      expect(canvas.getByRole("tabpanel")).toHaveAccessibleName("Method"),
    );
  },
};

/**
 * Disabled tabs stay focusable with arrow keys (so they're discoverable and
 * announced as unavailable) but are never selected.
 */
export const WithDisabledTab: Story = {
  render: (args) => (
    <Tabs defaultValue="ingredients" orientation={args.orientation}>
      <TabsList aria-label="Recipe sections" variant={args.variant}>
        <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
        <TabsTrigger value="nutrition" disabled>
          Nutrition
        </TabsTrigger>
        <TabsTrigger value="method">Method</TabsTrigger>
      </TabsList>
      <TabsContent value="ingredients" className={PANEL}>
        Ingredients list.
      </TabsContent>
      <TabsContent value="nutrition" className={PANEL}>
        Nutrition facts.
      </TabsContent>
      <TabsContent value="method" className={PANEL}>
        Step-by-step method.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tab", { name: "Nutrition" }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    const nutrition = canvas.getByRole("tab", { name: "Nutrition" });
    await expect(nutrition).toHaveFocus();
    await expect(nutrition).toHaveAttribute("aria-selected", "false");
    await expect(
      canvas.getByRole("tab", { name: "Ingredients" }),
    ).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowRight}");
    const method = canvas.getByRole("tab", { name: "Method" });
    await expect(method).toHaveFocus();
    await expect(method).toHaveAttribute("aria-selected", "true");
  },
};

export const WithIcons: Story = {
  render: (args) => (
    <Tabs defaultValue="ingredients" orientation={args.orientation}>
      <TabsList aria-label="Recipe sections" variant={args.variant}>
        <TabsTrigger value="ingredients">
          <Carrot aria-hidden /> Ingredients
        </TabsTrigger>
        <TabsTrigger value="method">
          <BookOpen aria-hidden /> Method
        </TabsTrigger>
        <TabsTrigger value="reviews">
          <MessageSquare aria-hidden /> Reviews
        </TabsTrigger>
      </TabsList>
      <TabsContent value="ingredients" className={PANEL}>
        Ingredients list.
      </TabsContent>
      <TabsContent value="method" className={PANEL}>
        Step-by-step method.
      </TabsContent>
      <TabsContent value="reviews" className={PANEL}>
        Reader reviews.
      </TabsContent>
    </Tabs>
  ),
};
