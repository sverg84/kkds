import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Button, Spinner } from "../../src";

const SIZES = ["sm", "default", "lg"] as const;

const meta = {
  title: "Custom/Spinner",
  component: Spinner,
  args: {
    size: "default",
    label: "Loading",
    decorative: false,
  },
  argTypes: {
    size: { control: "radio", options: SIZES },
    label: { control: "text" },
    decorative: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Indeterminate loading indicator. By default it is a polite `role="status"` with visually hidden `label` text (default "Loading"). Pass `decorative` inside controls that already convey the busy state (e.g. `Button loading`) so the name is not doubled. Animation stops under reduced motion.',
      },
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-6">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Spinner {...args} size={size} label={`Loading (${size})`} />
          <span className="text-xs text-muted-foreground">{size}</span>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("status")).toHaveLength(SIZES.length);
  },
};

/** The default: a status region announced by its label. The icon is hidden. */
export const StatusLabel: Story = {
  args: { label: "Loading recipes" },
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Loading recipes");
    const icon = canvasElement.querySelector("svg");
    await expect(icon).toHaveAttribute("aria-hidden", "true");
    await expect(icon).toHaveAttribute("focusable", "false");
  },
};

/** Hidden from assistive tech: the surrounding text says what is happening. */
export const Decorative: Story = {
  args: { decorative: true },
  render: (args) => (
    <p className="flex items-center gap-2 text-sm">
      <Spinner {...args} />
      Fetching your recipes…
    </p>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(canvasElement.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expect(canvas.queryByText("Loading")).toBeNull();
  },
};

/** `Button loading` uses a decorative spinner and keeps its own label. */
export const InButton: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading loadingText="Saving…">
        Save recipe
      </Button>
      <Button variant="outline" loading loadingText="Uploading photo…">
        Upload
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Saving…" });
    await expect(button).toHaveAttribute("aria-busy", "true");
    // The spinner inside does not add a second "Loading" name or status.
    await expect(canvas.queryByRole("status")).toBeNull();
  },
};

export const CustomScale: Story = {
  args: { className: "size-8 text-primary-text", label: "Loading photos" },
};
