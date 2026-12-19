import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import { Label, Textarea } from "../../src";
import { LONG_RECIPE } from "../fixtures";

const meta = {
  title: "Primitives/Textarea",
  component: Textarea,
  args: {
    id: "story-textarea",
    placeholder: "What makes this recipe special?",
    onChange: fn(),
  },
  argTypes: {
    placeholder: { control: "text" },
    rows: { control: { type: "number", min: 1, max: 20 } },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
    "aria-invalid": { control: "boolean" },
  },
  render: (args) => (
    <div className="flex max-w-md flex-col gap-2">
      <Label htmlFor={args.id}>Description</Label>
      <Textarea {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Multi-line text input that grows with its content (`field-sizing: content`) from a 4rem minimum. Label it like `Input`; inside a `Field`, use `FieldControl render={<Textarea />}`.",
      },
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div className="flex max-w-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ta-filled">With a value</Label>
        <Textarea
          {...args}
          id="story-ta-filled"
          defaultValue="Rich, silky, and deeply satisfying."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ta-readonly">Read-only</Label>
        <Textarea
          {...args}
          id="story-ta-readonly"
          readOnly
          defaultValue="Imported from the original source and cannot be edited."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ta-disabled">Disabled</Label>
        <Textarea
          {...args}
          id="story-ta-disabled"
          disabled
          defaultValue="Locked while saving."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ta-invalid">Invalid</Label>
        <Textarea
          {...args}
          id="story-ta-invalid"
          aria-invalid
          defaultValue="Too short"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ta-required">
          Required
          <span aria-hidden="true" className="text-destructive-text">
            *
          </span>
        </Label>
        <Textarea {...args} id="story-ta-required" required />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Disabled" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("textbox", { name: "Read-only" }),
    ).toHaveAttribute("readonly");
    await expect(
      canvas.getByRole("textbox", { name: "Invalid" }),
    ).toBeInvalid();
    await expect(
      canvas.getByRole("textbox", { name: /Required/ }),
    ).toBeRequired();
  },
};

export const MultilineTyping: Story = {
  play: async ({ canvas, args }) => {
    const textarea = canvas.getByRole("textbox", { name: "Description" });
    await userEvent.tab();
    await expect(textarea).toHaveFocus();
    // Enter inserts a newline rather than submitting.
    await userEvent.keyboard("Line one{Enter}Line two");
    await expect(textarea).toHaveValue("Line one\nLine two");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const LongContent: Story = {
  args: {
    defaultValue: `${LONG_RECIPE.description}\n\n${LONG_RECIPE.description}`,
  },
  play: async ({ canvas }) => {
    // Grows with content instead of clipping it behind a scrollbar.
    const textarea = canvas.getByRole("textbox", { name: "Description" });
    await expect(textarea.scrollHeight).toBeLessThanOrEqual(
      textarea.clientHeight + 2,
    );
  },
};

export const FixedRows: Story = {
  args: { rows: 6, className: "field-sizing-fixed" },
};

export const WithCharacterCount: Story = {
  render: function Render(args) {
    const [value, setValue] = React.useState("");
    const max = 280;
    return (
      <div className="flex max-w-md flex-col gap-2">
        <Label htmlFor={args.id}>Cook's note</Label>
        <Textarea
          {...args}
          value={value}
          maxLength={max}
          aria-describedby="story-ta-count"
          onChange={(event) => {
            setValue(event.target.value);
            args.onChange?.(event);
          }}
        />
        <p id="story-ta-count" className="text-sm text-muted-foreground">
          {max - value.length} characters left
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Cook's note" });
    await expect(textarea).toHaveAccessibleDescription("280 characters left");
    await userEvent.type(textarea, "Salt the water");
    await expect(canvas.getByText("266 characters left")).toBeVisible();
  },
};
