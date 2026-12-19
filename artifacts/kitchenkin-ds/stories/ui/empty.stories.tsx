import type { Meta, StoryObj } from "@storybook/react-vite";
import { CookingPot, Heart, SearchX } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";

import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../src";

const meta = {
  title: "Custom/Empty",
  component: Empty,
  args: {
    className: "max-w-xl border",
  },
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CookingPot />
        </EmptyMedia>
        <EmptyTitle>No recipes yet</EmptyTitle>
        <EmptyDescription>
          Add your first recipe to start your collection.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Add recipe</Button>
      </EmptyContent>
    </Empty>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Compound empty-state layout: `Empty` → `EmptyHeader` (`EmptyMedia`, `EmptyTitle`, `EmptyDescription`) → `EmptyContent` for actions. Explain why the surface is empty and what to do next. When it replaces a section's content, render the title as a heading (`render={<h2 />}`).",
      },
    },
  },
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** The title is a real heading, so screen-reader users can find the empty state by heading. */
export const AsSectionHeading: Story = {
  render: (args) => (
    <section aria-labelledby="favorites-empty">
      <Empty {...args}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Heart />
          </EmptyMedia>
          <EmptyTitle render={<h2 id="favorites-empty" />}>
            No favorites yet
          </EmptyTitle>
          <EmptyDescription>
            Tap the heart on any recipe to save it here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </section>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 2, name: "No favorites yet" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("region", { name: "No favorites yet" }),
    ).toBeVisible();
  },
};

export const NoResults: Story = {
  args: { className: "max-w-xl border bg-card" },
  render: (args) => {
    const onClear = fn();
    return (
      <Empty {...args}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchX />
          </EmptyMedia>
          <EmptyTitle>No recipes match “saffron”</EmptyTitle>
          <EmptyDescription>
            Try a different search, or <a href="#browse">browse all recipes</a>.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={onClear}>
            Clear search
          </Button>
        </EmptyContent>
      </Empty>
    );
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "browse all recipes" }),
    ).toBeVisible();
    await userEvent.tab();
    await expect(
      canvas.getByRole("link", { name: "browse all recipes" }),
    ).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toHaveFocus();
  },
};

export const MultipleActions: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CookingPot />
        </EmptyMedia>
        <EmptyTitle>Your shopping list is empty</EmptyTitle>
        <EmptyDescription>
          Add ingredients from a recipe, or type them in yourself.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-wrap justify-center gap-2">
          <Button>Browse recipes</Button>
          <Button variant="outline">Add item</Button>
        </div>
      </EmptyContent>
    </Empty>
  ),
};

export const TitleOnly: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyTitle>Nothing here</EmptyTitle>
      </EmptyHeader>
    </Empty>
  ),
};

export const DefaultMedia: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia>
          <CookingPot
            aria-hidden="true"
            className="size-12 text-muted-foreground"
          />
        </EmptyMedia>
        <EmptyTitle>No steps added</EmptyTitle>
        <EmptyDescription>
          Steps appear here as you write them.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
  args: { className: "border" },
};
