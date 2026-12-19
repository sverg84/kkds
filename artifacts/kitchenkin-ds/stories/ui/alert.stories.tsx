import type { Meta, StoryObj } from "@storybook/react-vite";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { expect } from "storybook/test";

import { Alert, AlertDescription, AlertTitle } from "../../src";

const VARIANTS = ["default", "destructive"] as const;
const LIVE = ["off", "polite", "assertive"] as const;

const meta = {
  title: "Custom/Alert",
  component: Alert,
  args: {
    variant: "default",
    live: "off",
  },
  argTypes: {
    variant: { control: "radio", options: VARIANTS },
    live: { control: "radio", options: LIVE },
  },
  render: (args) => (
    <Alert {...args}>
      {args.variant === "destructive" ? <CircleAlert /> : <Info />}
      <AlertTitle>
        {args.variant === "destructive"
          ? "Couldn't save recipe"
          : "You're viewing a demo"}
      </AlertTitle>
      <AlertDescription>
        {args.variant === "destructive"
          ? "Check your connection and try again."
          : "Changes are reset every night."}
      </AlertDescription>
    </Alert>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Inline message for notices, banners, and form-level errors. `live="off"` (default) for messages present on load, `"polite"` (`role=status`) for messages that appear after an action, `"assertive"` (`role=alert`) only for urgent errors. Always pair the destructive colour with an icon or title so meaning does not rest on colour.',
      },
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex max-w-xl flex-col gap-4">
      <Alert {...args} variant="default">
        <Info />
        <AlertTitle>You're viewing a demo</AlertTitle>
        <AlertDescription>Changes are reset every night.</AlertDescription>
      </Alert>
      <Alert {...args} variant="destructive">
        <CircleAlert />
        <AlertTitle>Couldn't save recipe</AlertTitle>
        <AlertDescription>
          Check your connection and try again.
        </AlertDescription>
      </Alert>
    </div>
  ),
};

/** Every variant with each combination of icon, title, and description. */
export const Composition: Story = {
  render: (args) => (
    <div className="grid max-w-3xl gap-6 md:grid-cols-2">
      {VARIANTS.map((variant) => {
        const Icon = variant === "destructive" ? CircleAlert : CircleCheck;
        const title =
          variant === "destructive" ? "Upload failed" : "Recipe published";
        const description =
          variant === "destructive"
            ? "The photo is larger than 10 MB."
            : "Anyone with the link can now see it.";
        return (
          <div key={variant} className="flex flex-col gap-3">
            <Alert {...args} variant={variant}>
              <Icon />
              <AlertTitle>{title}</AlertTitle>
              <AlertDescription>{description}</AlertDescription>
            </Alert>
            <Alert {...args} variant={variant}>
              <Icon />
              <AlertTitle>{title}</AlertTitle>
            </Alert>
            <Alert {...args} variant={variant}>
              <AlertTitle>{title}</AlertTitle>
              <AlertDescription>{description}</AlertDescription>
            </Alert>
            <Alert {...args} variant={variant}>
              <Icon />
              <AlertDescription>{description}</AlertDescription>
            </Alert>
          </div>
        );
      })}
    </div>
  ),
};

export const WithRichDescription: Story = {
  render: (args) => (
    <Alert {...args} className="max-w-xl">
      <Info />
      <AlertTitle>Ingredients were imported</AlertTitle>
      <AlertDescription>
        <p>We matched 12 of 14 ingredients from the pasted recipe.</p>
        <p>
          Review the two unmatched lines, or{" "}
          <a href="#help">read how importing works</a>.
        </p>
      </AlertDescription>
    </Alert>
  ),
};

export const LongTitleClamps: Story = {
  render: (args) => (
    <div className="max-w-xs">
      <Alert {...args}>
        <Info />
        <AlertTitle>
          This recipe was shared with you by someone who is not in your
          household
        </AlertTitle>
        <AlertDescription>The title is clamped to one line.</AlertDescription>
      </Alert>
    </div>
  ),
};

export const LivePolite: Story = {
  args: { live: "polite" },
  play: async ({ canvas }) => {
    // Messages that appear after an action announce politely.
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "You're viewing a demo",
    );
    await expect(canvas.queryByRole("alert")).toBeNull();
  },
};

export const LiveAssertive: Story = {
  args: { variant: "destructive", live: "assertive" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Couldn't save recipe",
    );
  },
};

export const LiveOff: Story = {
  play: async ({ canvas }) => {
    // Banners present on load are not live regions.
    await expect(canvas.queryByRole("status")).toBeNull();
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(canvas.getByText("You're viewing a demo")).toBeVisible();
  },
};
