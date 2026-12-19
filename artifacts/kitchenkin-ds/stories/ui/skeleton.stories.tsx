import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Card, CardContent, CardHeader, Skeleton } from "../../src";

const meta = {
  title: "Primitives/Skeleton",
  component: Skeleton,
  args: {
    className: "h-4 w-48",
  },
  parameters: {
    docs: {
      description: {
        component:
          "A placeholder shape shown while content loads. Skeletons are decorative: announce loading once for the region (for example `aria-busy` on the container plus visually hidden “Loading…” text), not per shape. The pulse stops under `prefers-reduced-motion`.",
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Skeleton {...args} style={{ height: "1rem", width: "12rem" }} />
  ),
};

export const Shapes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Skeleton
        className="size-12 rounded-full"
        style={{ width: "3rem", height: "3rem", borderRadius: "9999px" }}
      />
      <div className="grid gap-2" style={{ flex: 1, maxWidth: "20rem" }}>
        <Skeleton style={{ height: "1rem", width: "66%" }} />
        <Skeleton style={{ height: "1rem", width: "100%" }} />
        <Skeleton style={{ height: "1rem", width: "80%" }} />
      </div>
    </div>
  ),
};

/** A loading card: the region is busy and says so once for screen readers. */
export const LoadingCard: Story = {
  render: () => (
    <div aria-busy="true" className="max-w-sm">
      <span className="sr-only" role="status">
        Loading recipe…
      </span>
      <Card aria-hidden>
        <Skeleton
          className="aspect-video w-full rounded-none"
          style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 0 }}
        />
        <CardHeader>
          <Skeleton style={{ height: "1.25rem", width: "60%" }} />
          <Skeleton style={{ height: "1rem", width: "90%" }} />
        </CardHeader>
        <CardContent className="flex gap-2">
          <Skeleton style={{ height: "1.25rem", width: "4rem" }} />
          <Skeleton style={{ height: "1.25rem", width: "4rem" }} />
        </CardContent>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Loading recipe…",
    );
  },
};

export const List: Story = {
  render: () => (
    <ul
      aria-busy="true"
      aria-label="Recipes"
      className="grid gap-4"
      style={{ maxWidth: "24rem" }}
    >
      {[0, 1, 2].map((item) => (
        <li key={item} className="flex items-center gap-3">
          <Skeleton style={{ width: "4rem", height: "3rem" }} />
          <div className="grid gap-2" style={{ flex: 1 }}>
            <Skeleton style={{ height: "1rem", width: "70%" }} />
            <Skeleton style={{ height: "0.75rem", width: "40%" }} />
          </div>
        </li>
      ))}
    </ul>
  ),
};
