import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { RecipeMetadata } from "../../src";

const meta = {
  title: "KitchenKin/RecipeMetadata",
  component: RecipeMetadata,
  args: {
    prepTime: "15 min",
    cookTime: "30 min",
    servings: 4,
  },
  argTypes: {
    servings: { control: "text" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Prep, cook, and servings row. A description list (`<dl>`) pairs each value with its label; icons are decorative and differ per item. Renders nothing when every value is missing. Pass `prepMinutes` / `cookMinutes` to format durations (\"1 hr 15 min\") with a matching `<time dateTime>`, or ISO 8601 `prepDateTime` / `cookDateTime` alongside the string props. `yieldLabel` adds \"Makes 24 cookies\".",
      },
    },
  },
} satisfies Meta<typeof RecipeMetadata>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const All: Story = {
  play: async ({ canvasElement }) => {
    const terms = [...canvasElement.querySelectorAll("dt")].map((dt) =>
      dt.textContent?.trim(),
    );
    const values = [...canvasElement.querySelectorAll("dd")].map(
      (dd) => dd.textContent,
    );
    await expect(terms).toEqual(["Prep:", "Cook:", "Servings"]);
    await expect(values).toEqual(["15 min", "30 min", "4 servings"]);
    for (const svg of canvasElement.querySelectorAll("svg")) {
      await expect(svg).toHaveAttribute("aria-hidden", "true");
    }
  },
};

export const WithMachineReadableTimes: Story = {
  args: { prepDateTime: "PT15M", cookDateTime: "PT30M" },
  play: async ({ canvasElement }) => {
    const times = [...canvasElement.querySelectorAll("time")].map(
      (t) => t.dateTime,
    );
    await expect(times).toEqual(["PT15M", "PT30M"]);
  },
};

export const PrepOnly: Story = {
  args: { cookTime: null, servings: null },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("dt")).toHaveLength(1);
  },
};

export const CookAndServingsLabel: Story = {
  args: { prepTime: null, servings: "Makes 12 cookies" },
};

export const OneServing: Story = {
  args: { prepTime: null, cookTime: null, servings: 1 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("dd")).toHaveTextContent(
      /^1 serving$/,
    );
  },
};

/** No values: nothing renders. */
export const Empty: Story = {
  args: { prepTime: null, cookTime: null, servings: null },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=recipe-metadata]"),
    ).toBeNull();
  },
};

export const WrapsWhenNarrow: Story = {
  args: {
    prepTime: "1 hr 15 min",
    cookTime: "2 hr 45 min",
    servings: "6 to 8 servings",
  },
  render: (args) => (
    <div className="max-w-48">
      <RecipeMetadata {...args} />
    </div>
  ),
};

/** Minutes are formatted, and get a machine-readable `dateTime`. */
export const FromMinutes: Story = {
  args: {
    prepTime: undefined,
    cookTime: undefined,
    prepMinutes: 20,
    cookMinutes: 75,
    servings: 6,
  },
  play: async ({ canvasElement }) => {
    const times = [...canvasElement.querySelectorAll("time")].map((t) => [
      t.textContent,
      t.dateTime,
    ]);
    await expect(times).toEqual([
      ["20 min", "PT20M"],
      ["1 hr 15 min", "PT1H15M"],
    ]);
  },
};

/** A no-cook recipe that makes a batch: cook time 0 is hidden. */
export const WithYield: Story = {
  args: {
    prepTime: undefined,
    cookTime: undefined,
    prepMinutes: 15,
    cookMinutes: 0,
    servings: 12,
    yieldLabel: "24 cookies",
  },
  play: async ({ canvasElement }) => {
    const terms = [...canvasElement.querySelectorAll("dt")].map((dt) =>
      dt.textContent?.trim(),
    );
    await expect(terms).toEqual(["Prep:", "Servings", "Makes"]);
    const values = [...canvasElement.querySelectorAll("dd")].map(
      (dd) => dd.textContent,
    );
    await expect(values).toEqual(["15 min", "12 servings", "24 cookies"]);
  },
};
