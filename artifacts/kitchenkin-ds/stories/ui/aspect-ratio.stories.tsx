import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { IMAGES } from "../fixtures";
import { AspectRatio } from "../../src";

const RATIOS = [
  { label: "16:9", ratio: 16 / 9 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "1:1", ratio: 1 },
  { label: "3:4", ratio: 3 / 4 },
] as const;

const meta = {
  title: "Primitives/AspectRatio",
  component: AspectRatio,
  args: {
    ratio: 16 / 9,
  },
  argTypes: {
    ratio: { control: { type: "number", min: 0.25, max: 4, step: 0.05 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Holds a box at a fixed width-to-height ratio, so media reserves its space before it loads and the layout doesn\'t shift. Fill it with an absolutely sized child such as `<img className="size-full object-cover" />`.',
      },
    },
  },
} satisfies Meta<typeof AspectRatio>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ maxWidth: "28rem" }}>
      <AspectRatio {...args} className="overflow-hidden rounded-xl">
        <img
          src={IMAGES.carbonara}
          alt="A bowl of spaghetti carbonara"
          className="size-full object-cover"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AspectRatio>
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const box = canvasElement.querySelector<HTMLElement>(
      "[data-slot=aspect-ratio]",
    )!;
    const { width, height } = box.getBoundingClientRect();
    await expect(width / height).toBeCloseTo(args.ratio, 1);
  },
};

export const Ratios: Story = {
  render: () => (
    <div
      className="grid items-start gap-4"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }}
    >
      {RATIOS.map(({ label, ratio }, index) => (
        <figure key={label} className="grid gap-2">
          <AspectRatio ratio={ratio} className="overflow-hidden rounded-lg">
            <img
              src={
                [IMAGES.salad, IMAGES.curry, IMAGES.cake, IMAGES.soup][index]
              }
              alt=""
              className="size-full object-cover"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AspectRatio>
          <figcaption className="text-sm text-muted-foreground">
            {label}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** Non-image content: text stays legible over the muted placeholder. */
export const WithContent: Story = {
  render: (args) => (
    <div style={{ maxWidth: "28rem" }}>
      <AspectRatio {...args} className="flex items-end rounded-xl bg-muted p-6">
        <div>
          <p className="text-lg font-semibold">Video coming soon</p>
          <p className="text-sm text-muted-foreground">
            Maria is filming the carbonara method this week.
          </p>
        </div>
      </AspectRatio>
    </div>
  ),
};
