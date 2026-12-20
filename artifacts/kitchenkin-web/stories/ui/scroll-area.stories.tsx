import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { CUISINES, IMAGES, RECIPES } from "../fixtures";
import { ScrollArea, ScrollBar, Separator } from "../../src";

const meta = {
  title: "Primitives/ScrollArea",
  component: ScrollArea,
  parameters: {
    docs: {
      description: {
        component:
          "A scroll container with a themed scrollbar. Native scrolling (wheel, touch, keyboard) still works, and the viewport is in the tab order so keyboard users can scroll content that has nothing focusable in it.",
      },
    },
  },
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ScrollArea
      {...args}
      className="w-56 rounded-md border"
      style={{ height: "18rem" }}
    >
      <div className="p-4">
        <h2 className="mb-4 text-sm font-medium">Cuisines</h2>
        {CUISINES.map((cuisine, index) => (
          <div key={cuisine}>
            {index > 0 ? <Separator className="my-2" /> : null}
            <p className="text-sm">{cuisine}</p>
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};

/**
 * The viewport is in the tab order, so keyboard users can focus it and scroll
 * with the arrow keys. (Synthetic key events don't scroll, so the test scrolls
 * programmatically after checking focus.)
 */
export const KeyboardScrolling: Story = {
  ...Playground,
  play: async ({ canvasElement }) => {
    const viewport = canvasElement.querySelector<HTMLElement>(
      "[data-slot=scroll-area-viewport]",
    )!;
    await waitFor(() =>
      expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight),
    );
    await userEvent.tab();
    await expect(viewport).toHaveFocus();
    viewport.scrollTop = viewport.scrollHeight;
    await waitFor(() => expect(viewport.scrollTop).toBeGreaterThan(0));
    await expect(within(viewport).getByText("Vietnamese")).toBeVisible();
  },
};

export const Horizontal: Story = {
  render: (args) => (
    <ScrollArea
      {...args}
      className="w-96 rounded-md border"
      style={{ maxWidth: "100%" }}
    >
      <ul className="flex w-max gap-4 p-4">
        {RECIPES.concat(RECIPES).map((recipe, index) => (
          <li key={`${recipe.id}-${index}`} className="shrink-0">
            <figure className="w-40">
              <img
                src={recipe.imageUrl ?? IMAGES.soup}
                alt=""
                className="aspect-video w-full rounded-md object-cover"
                style={{
                  width: "10rem",
                  aspectRatio: "16 / 9",
                  objectFit: "cover",
                }}
              />
              <figcaption className="pt-2 text-xs text-muted-foreground">
                {recipe.title}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};
