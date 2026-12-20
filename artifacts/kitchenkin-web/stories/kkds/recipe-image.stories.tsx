import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { RecipeImage } from "../../src";
import { IMAGES } from "../fixtures";

const RATIOS = [
  { label: "16:9 (default)", value: 16 / 9 },
  { label: "4:3", value: 4 / 3 },
  { label: "1:1", value: 1 },
  { label: "3:4", value: 3 / 4 },
] as const;

const meta = {
  title: "KitchenKin/RecipeImage",
  component: RecipeImage,
  args: {
    src: IMAGES.carbonara,
    alt: "Pasta Carbonara in a white bowl",
    aspectRatio: 16 / 9,
    priority: false,
  },
  argTypes: {
    src: {
      control: "select",
      options: [...Object.keys(IMAGES), "none"],
      mapping: { ...IMAGES, none: null },
    },
    aspectRatio: { control: { type: "number", step: 0.1 } },
  },
  render: (args) => (
    <div className="max-w-md">
      <RecipeImage {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Aspect-ratio-constrained recipe photo with object-cover framing and a warm branded placeholder. Give a meaningful `alt`, or `alt=""` when decorative (as in `RecipeCard`). Without `src`, the placeholder is a `role="img"` named "No photo: {alt}" (or hidden when `alt` is empty); it also sits beneath real photos, so slow loads show brand art.',
      },
    },
  },
} satisfies Meta<typeof RecipeImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithImage: Story = {
  play: async ({ canvas }) => {
    const img = canvas.getByRole("img", {
      name: "Pasta Carbonara in a white bowl",
    });
    await expect(img).toHaveAttribute("loading", "lazy");
  },
};

export const Priority: Story = {
  args: { priority: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img")).toHaveAttribute("loading", "eager");
  },
};

/** No photo: the placeholder is named so nobody is told a photo exists. */
export const Placeholder: Story = {
  args: { src: null, alt: "Chocolate Lava Cake" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: "No photo: Chocolate Lava Cake" }),
    ).toBeVisible();
  },
};

export const PlaceholderCustomLabel: Story = {
  args: {
    src: null,
    alt: "Chocolate Lava Cake",
    placeholderLabel: "Photo coming soon",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: "Photo coming soon" }),
    ).toBeVisible();
  },
};

/** `alt=""` hides the placeholder from assistive tech entirely. */
export const DecorativePlaceholder: Story = {
  args: { src: null, alt: "" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
  },
};

export const DecorativeImage: Story = {
  args: { alt: "" },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("img")).toBeNull();
  },
};

export const AspectRatios: Story = {
  render: (args) => (
    <div className="grid max-w-3xl grid-cols-2 gap-6 md:grid-cols-4">
      {RATIOS.map(({ label, value }) => (
        <figure key={label} className="flex flex-col gap-2">
          <RecipeImage {...args} aspectRatio={value} />
          <figcaption className="text-xs text-muted-foreground">
            {label}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

export const PlaceholderAspectRatios: Story = {
  args: { src: null, alt: "Chocolate Lava Cake" },
  render: (args) => (
    <div className="grid max-w-3xl grid-cols-2 gap-6 md:grid-cols-4">
      {RATIOS.map(({ label, value }) => (
        <figure key={label} className="flex flex-col gap-2">
          <RecipeImage {...args} aspectRatio={value} />
          <figcaption className="text-xs text-muted-foreground">
            {label}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** `renderImage` swaps the `<img>` for a framework image (e.g. Next.js `Image`). */
export const RenderImage: Story = {
  args: {
    renderImage: ({ src, alt, priority, className }) => (
      <img
        src={src}
        alt={alt}
        className={className}
        loading={priority ? "eager" : "lazy"}
        data-framework-image="true"
      />
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img")).toHaveAttribute(
      "data-framework-image",
      "true",
    );
  },
};
