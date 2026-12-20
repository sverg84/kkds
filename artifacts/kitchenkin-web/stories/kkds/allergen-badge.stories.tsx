import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { ALLERGEN_META, AllergenBadge } from "../../src";

const ALLERGENS = Object.keys(ALLERGEN_META);

const meta = {
  title: "KitchenKin/AllergenBadge",
  component: AllergenBadge,
  args: {
    tag: "DAIRY",
  },
  argTypes: {
    tag: { control: "select", options: ALLERGENS },
    label: { table: { disable: true } },
  },
  // Badges need a group name such as "Contains" for screen-reader context;
  // AllergenList provides it in real use.
  render: (args) => (
    <ul aria-label="Contains" className="flex flex-wrap gap-1.5">
      <li>
        <AllergenBadge {...args} />
      </li>
    </ul>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Outline badge with a warning icon marking an allergen the recipe *contains*. The icon and outline keep it distinct from `CategoryBadge` (filled) and `DietaryBadge` (leaf) without relying on colour. Known allergens expose a description as a `title` tooltip. Prefer `AllergenList`, which names the group "Contains".',
      },
    },
  },
} satisfies Meta<typeof AllergenBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Every allergen in `ALLERGEN_META`. */
export const AllKnownAllergens: Story = {
  render: () => (
    <ul aria-label="Contains" className="flex max-w-xl flex-wrap gap-1.5">
      {ALLERGENS.map((tag) => (
        <li key={tag}>
          <AllergenBadge tag={tag} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(
      ALLERGENS.length,
    );
    // Known allergens expose their description as a tooltip.
    for (const { label, description } of Object.values(ALLERGEN_META)) {
      await expect(
        canvas.getByText(label).closest("[data-slot=allergen-badge]"),
      ).toHaveAttribute("title", description);
    }
  },
};

/** Any casing is normalised for display; unknown tags are humanised with no tooltip. */
export const InputNormalisation: Story = {
  render: () => (
    <ul aria-label="Contains" className="flex flex-wrap gap-1.5">
      {[
        "TreeNuts",
        "tree nuts",
        "tree-nuts",
        "TREE_NUTS",
        "Dairy",
        "MY_CUSTOM_TAG",
      ].map((tag) => (
        <li key={tag}>
          <AllergenBadge tag={tag} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Tree nuts")).toHaveLength(4);
    const unknown = canvas.getByText("My custom tag");
    await expect(
      unknown.closest("[data-slot=allergen-badge]"),
    ).not.toHaveAttribute("title");
  },
};

/** The deprecated `label` prop still works. */
export const DeprecatedLabelProp: Story = {
  args: { tag: undefined, label: "PEANUTS" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Peanuts")).toBeVisible();
  },
};

export const IconIsDecorative: Story = {
  args: { tag: "SESAME" },
  play: async ({ canvasElement, canvas }) => {
    await expect(canvasElement.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expect(
      canvas.getByRole("list", { name: "Contains" }),
    ).toHaveTextContent("Sesame");
  },
};
