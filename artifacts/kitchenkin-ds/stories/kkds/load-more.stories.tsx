import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { LoadMore, RecipeCard, type LoadMoreProps } from "../../src";
import { RECIPES } from "../fixtures";

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

const PAGE = 2;
const TOTAL = 6;

/** A paged list of cards: each click loads the next page after a short delay. */
function PagedRecipes(props: LoadMoreProps & { delay?: number }) {
  const { delay = 300, ...rest } = props;
  const [count, setCount] = React.useState(PAGE);
  const [loading, setLoading] = React.useState(false);
  const [status, setStatus] = React.useState("");

  const loadMore = () => {
    if (loading) return;
    rest.onLoadMore();
    setLoading(true);
    setTimeout(() => {
      const next = Math.min(count + PAGE, TOTAL);
      setStatus(
        `Loaded ${next - count} more recipes. Showing ${next} of ${TOTAL}.`,
      );
      setCount(next);
      setLoading(false);
    }, delay);
  };

  return (
    <section aria-labelledby="load-more-heading" className="space-y-4">
      <h2 id="load-more-heading" className="text-lg font-semibold">
        Weeknight dinners
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, i) => {
          const recipe = RECIPES[i % RECIPES.length];
          return (
            <RecipeCard
              key={i}
              title={`${recipe.title} ${i + 1}`}
              imageUrl={recipe.imageUrl}
              prepTime={recipe.prepTime}
              cookTime={recipe.cookTime}
              headingLevel={3}
            />
          );
        })}
      </div>
      <LoadMore
        {...rest}
        hasMore={count < TOTAL}
        loading={loading}
        onLoadMore={loadMore}
        statusMessage={status}
      />
    </section>
  );
}

const meta = {
  title: "KitchenKin/LoadMore",
  component: LoadMore,
  args: {
    onLoadMore: fn(),
    hasMore: true,
    loading: false,
    label: "Load more recipes",
    loadingLabel: "Loading…",
    endMessage: "You've seen every recipe.",
  },
  argTypes: {
    hasMore: { control: "boolean" },
    loading: { control: "boolean" },
    autoLoad: { control: "boolean" },
    label: { control: "text" },
    loadingLabel: { control: "text" },
    endMessage: { control: "text" },
    statusMessage: { control: "text" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Continuation control for paged recipe lists, with optional infinite scroll (`autoLoad`). A real button stays in the tab order, each page is announced politely through `statusMessage`, and after the last page focus moves to the end message instead of being lost.",
      },
    },
  },
} satisfies Meta<typeof LoadMore>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Idle: Story = {
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Load more recipes" });
    await userEvent.click(button);
    await expect(args.onLoadMore).toHaveBeenCalledTimes(1);
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvas, args }) => {
    // Stays focusable with aria-busy; activating it does nothing mid-load.
    const button = canvas.getByRole("button", { name: "Loading…" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onLoadMore).not.toHaveBeenCalled();
  },
};

export const NoMore: Story = {
  args: { hasMore: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(canvas.getByText("You've seen every recipe.")).toBeVisible();
  },
};

export const WithStatusMessage: Story = {
  args: { statusMessage: "Loaded 12 more recipes. Showing 24 of 60." },
};

export const PagedList: Story = {
  render: (args) => <PagedRecipes {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Load more recipes" });
    await userEvent.click(button);
    await expect(args.onLoadMore).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(4),
    );
    // Focus stays on the button so keyboard users continue from where they were.
    await expect(
      canvas.getByRole("button", { name: "Load more recipes" }),
    ).toHaveFocus();
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Showing 4 of 6"),
    );

    // The last page removes the button; focus moves to the end message.
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.queryByRole("button")).toBeNull());
    await waitFor(() =>
      expect(canvasElement.ownerDocument.activeElement).toHaveTextContent(
        "You've seen every recipe.",
      ),
    );
    await expect(liveText(canvasElement)).toContain("Showing 6 of 6");
  },
};
