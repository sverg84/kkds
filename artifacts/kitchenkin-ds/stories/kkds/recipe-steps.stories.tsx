import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { RecipeSteps, type RecipeStepInput } from "../../src";
import { STEPS } from "../fixtures";

const PLAIN: string[] = [
  "Preheat the oven to 200°C and line a tray with baking paper.",
  "Toss the vegetables with olive oil, salt, and pepper.",
  "Roast for 35 minutes, turning once, until golden at the edges.",
];

const LONG: RecipeStepInput[] = [
  "Soak the chickpeas overnight in plenty of cold water, then drain and rinse.",
  "Simmer the chickpeas in fresh water for 45 minutes until completely tender, skimming any foam from the surface as they cook.",
  {
    step: 3,
    instruction:
      "Meanwhile, toast the whole spices in a dry pan until fragrant.",
    tip: "Shake the pan constantly; cumin burns in seconds.",
  },
  "Grind the toasted spices to a fine powder.",
  "Fry the onion in oil over a medium heat for 12 to 15 minutes until deeply golden.",
  "Add the garlic, ginger, and chilli and cook for another 2 minutes.",
  "Stir in the ground spices and tomato paste and cook until the oil separates.",
  "Add the chopped tomatoes and simmer for 10 minutes.",
  {
    step: 9,
    instruction:
      "Add the drained chickpeas and enough cooking liquid to loosen.",
    tip: "The starchy cooking liquid thickens the sauce better than water.",
  },
  "Simmer gently for 20 minutes, stirring now and then.",
  "Finish with lemon juice, garam masala, and plenty of fresh coriander.",
  "Rest for 5 minutes before serving with rice or flatbread.",
];

const meta = {
  title: "KitchenKin/RecipeSteps",
  component: RecipeSteps,
  args: {
    steps: STEPS,
    title: "Instructions",
  },
  argTypes: {
    title: { control: "text" },
    headingLevel: { control: "select", options: [2, 3, 4, 5, 6] },
  },
  render: (args) => (
    <div className="max-w-xl">
      <RecipeSteps {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Numbered recipe instructions with optional tips. An `<ol>`, so screen readers announce positions; the number badges are `aria-hidden`. Accepts `RecipeStep` objects or plain strings (numbered by position). Tips are paragraphs prefixed with a visible "Tip:", not `<aside>` landmarks.',
      },
    },
  },
} satisfies Meta<typeof RecipeSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithTips: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("region", { name: "Instructions" }),
    ).toBeInTheDocument();
    const list = canvas.getByRole("list");
    await expect(list.tagName).toBe("OL");
    await expect(within(list).getAllByRole("listitem")).toHaveLength(
      STEPS.length,
    );
    await expect(canvas.getAllByText("Tip:")).toHaveLength(2);
    // The decorative badges are hidden, so numbers are not read twice.
    for (const badge of list.querySelectorAll("li > span")) {
      await expect(badge).toHaveAttribute("aria-hidden", "true");
    }
  },
};

export const PlainStrings: Story = {
  args: { steps: PLAIN },
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole("listitem");
    await expect(items).toHaveLength(3);
    await expect(items[2]).toHaveAttribute("value", "3");
  },
};

export const WithoutTitle: Story = {
  args: { title: undefined, steps: PLAIN },
};

export const LongMixed: Story = {
  args: { steps: LONG, title: "Method" },
};

export const Empty: Story = {
  args: { steps: [] },
};
