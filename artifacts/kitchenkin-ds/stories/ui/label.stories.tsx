import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";

import { Checkbox, Input, Label, Switch } from "../../src";

const meta = {
  title: "Primitives/Label",
  component: Label,
  args: {
    children: "Recipe title",
    htmlFor: "story-label-input",
  },
  argTypes: {
    children: { control: "text" },
  },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label {...args} />
      <Input id="story-label-input" placeholder="e.g. Pasta Carbonara" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Native `<label>` with KKDS type styles. Point `htmlFor` at the control's `id` (or wrap the control) so clicking the label focuses it and screen readers announce the name. Inside a `Field`, use `FieldLabel`, which wires `htmlFor` for you. It dims automatically when a preceding `peer` control is disabled.",
      },
    },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ClickFocusesControl: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Recipe title" });
    await userEvent.click(canvas.getByText("Recipe title"));
    await expect(input).toHaveFocus();
  },
};

export const Required: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="story-label-required">
        Recipe title
        <span aria-hidden="true" className="text-destructive-text">
          *
        </span>
      </Label>
      <Input id="story-label-required" required />
    </div>
  ),
  play: async ({ canvas }) => {
    // The asterisk is decorative; `required` carries the semantics.
    await expect(
      canvas.getByRole("textbox", { name: "Recipe title" }),
    ).toBeRequired();
  },
};

export const Optional: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="story-label-optional">
        Source URL{" "}
        <span className="font-normal text-muted-foreground">(optional)</span>
      </Label>
      <Input id="story-label-optional" type="url" />
    </div>
  ),
};

export const WrappingControl: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox defaultChecked /> Email me new recipes
      </Label>
      <Label>
        <Switch /> Background sync
      </Label>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", { name: "Email me new recipes" }),
    ).toBeVisible();
    const sync = canvas.getByRole("switch", { name: "Background sync" });
    await userEvent.click(canvas.getByText("Background sync"));
    await expect(sync).toHaveAttribute("aria-checked", "true");
  },
};

export const DisabledPeer: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Checkbox id="story-label-peer-enabled" className="peer" />
        <Label htmlFor="story-label-peer-enabled">Enabled option</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="story-label-peer-disabled" className="peer" disabled />
        <Label htmlFor="story-label-peer-disabled">
          Disabled option (label dims with it)
        </Label>
      </div>
    </div>
  ),
};

export const LongLabel: Story = {
  args: {
    children:
      "Anything else the cook should know before starting, such as equipment, substitutions, or timing",
  },
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label {...args} className="leading-snug" />
      <Input id="story-label-input" />
    </div>
  ),
};
