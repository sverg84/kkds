import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { DIETARY_META, DietaryBadge } from "../../src";

const DIETARY_TAGS = Object.keys(DIETARY_META);

const meta = {
  title: "KitchenKin/DietaryBadge",
  component: DietaryBadge,
  args: {
    tag: "VEGAN",
  },
  argTypes: {
    tag: { control: "select", options: DIETARY_TAGS },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Outline badge with a leaf icon marking what a recipe is *suitable for* or *free from*. Descriptive, not cautionary: use `AllergenBadge` for what a recipe contains. `RecipeCard` renders known dietary tags with this badge automatically. Known tags expose a description as a `title` tooltip.",
      },
    },
  },
} satisfies Meta<typeof DietaryBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every tag in `DIETARY_META`. */
export const AllKnownDietaryTags: Story = {
  render: () => (
    <ul aria-label="Suitable for" className="flex max-w-xl flex-wrap gap-1.5">
      {DIETARY_TAGS.map((tag) => (
        <li key={tag}>
          <DietaryBadge tag={tag} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      DIETARY_TAGS.length,
    );
    for (const { label, description } of Object.values(DIETARY_META)) {
      await expect(
        canvas.getByText(label).closest("[data-slot=dietary-badge]"),
      ).toHaveAttribute("title", description);
    }
  },
};

/** Any casing is normalised for display. */
export const InputNormalisation: Story = {
  render: () => (
    <ul aria-label="Suitable for" className="flex flex-wrap gap-1.5">
      {[
        "GLUTEN_FREE",
        "GlutenFree",
        "gluten free",
        "gluten-free",
        "LOW_FODMAP",
      ].map((tag) => (
        <li key={tag}>
          <DietaryBadge tag={tag} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Gluten free")).toHaveLength(4);
    // Unknown tags are humanised and have no tooltip.
    await expect(
      canvas.getByText("Low fodmap").closest("[data-slot=dietary-badge]"),
    ).not.toHaveAttribute("title");
  },
};

export const IconIsDecorative: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  },
};
