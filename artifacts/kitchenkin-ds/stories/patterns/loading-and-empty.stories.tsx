import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChefHat, RefreshCw, Search } from "lucide-react";
import { expect } from "storybook/test";

import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  RecipeCardSkeleton,
} from "../../src";

type PageState = "loading" | "empty" | "no-results" | "error";

/** The discovery page frame, with the results area in one of four states. */
function RecipeListState({
  state,
  query = "quinoa",
}: {
  state: PageState;
  query?: string;
}) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <h1 className="text-3xl font-bold tracking-tight">My recipes</h1>
      <section
        aria-labelledby="results-heading"
        className="flex flex-col gap-4"
      >
        <h2 id="results-heading" className="text-xl font-semibold">
          {state === "no-results" ? "Search results" : "Saved recipes"}
        </h2>

        {state === "loading" && (
          // Same count as the page size: the skeleton grid matches the live
          // grid, so nothing shifts when results arrive. It is its own polite
          // role="status" region.
          <RecipeCardSkeleton count={6} label="Loading your recipes" />
        )}

        {state === "empty" && (
          <Empty className="border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ChefHat aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle render={<h3 />}>Your recipe box is empty</EmptyTitle>
              <EmptyDescription>
                Start building your collection by creating your first recipe.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button>Create a recipe</Button>
            </EmptyContent>
          </Empty>
        )}

        {state === "no-results" && (
          <Empty className="border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle render={<h3 />}>
                No recipes match “{query}”
              </EmptyTitle>
              <EmptyDescription>
                Try a different ingredient or browse by category.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline">Clear filters</Button>
            </EmptyContent>
          </Empty>
        )}

        {state === "error" && (
          <Empty className="border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <RefreshCw aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle render={<h3 />}>
                We couldn't load your recipes
              </EmptyTitle>
              <EmptyDescription>
                Your saved recipes are safe. Check your connection and try
                again.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline">Try again</Button>
            </EmptyContent>
          </Empty>
        )}
      </section>
    </main>
  );
}

const meta = {
  title: "KitchenKin/Patterns/LoadingAndEmpty",
  component: RecipeListState,
  args: { state: "loading" },
  argTypes: {
    state: {
      control: "inline-radio",
      options: ["loading", "empty", "no-results", "error"],
    },
    query: { control: "text" },
  },
  parameters: {
    layout: "fullscreen",
    kkds: { bare: true },
    docs: {
      description: {
        component:
          "Loading and empty states (docs/patterns.md §4). The skeleton uses the page size and the canonical grid so nothing shifts when data arrives. Empty states are inviting, not apologetic, with exactly one action; the title is a heading at the right level for the outline.",
      },
    },
  },
} satisfies Meta<typeof RecipeListState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading your recipes");
  },
};

export const LoadingMobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};

export const IntrinsicallyEmpty: Story = {
  args: { state: "empty" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "Your recipe box is empty",
      }),
    ).toBeVisible();
    await expect(canvas.getAllByRole("button")).toHaveLength(1);
  },
};

export const NoResults: Story = {
  args: { state: "no-results" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "No recipes match “quinoa”",
      }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Clear filters" }),
    ).toBeVisible();
  },
};

export const LoadError: Story = {
  args: { state: "error" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).toBeVisible();
  },
};
