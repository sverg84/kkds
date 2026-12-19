import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import { Input, Label } from "../../src";

const meta = {
  title: "Primitives/Input",
  component: Input,
  args: {
    id: "story-input",
    placeholder: "e.g. Pasta Carbonara",
    onChange: fn(),
  },
  argTypes: {
    type: {
      control: "select",
      options: [
        "text",
        "email",
        "password",
        "number",
        "search",
        "url",
        "tel",
        "date",
        "file",
      ],
    },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
    "aria-invalid": { control: "boolean" },
  },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor={args.id}>Recipe title</Label>
      <Input {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Single-line text input. Always give it a label (`Label htmlFor`, or `Field` + `FieldControl`, which also wires description and error). Placeholders are hints, not labels. `aria-invalid` switches to the destructive border and ring.",
      },
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const TYPES = [
  { type: "text", label: "Name", placeholder: "Maria Rossi" },
  { type: "email", label: "Email", placeholder: "name@example.com" },
  { type: "password", label: "Password", placeholder: "" },
  { type: "number", label: "Servings", placeholder: "4" },
  {
    type: "search",
    label: "Search recipes",
    placeholder: "Search by name or ingredient",
  },
  {
    type: "url",
    label: "Source URL",
    placeholder: "https://example.com/recipe",
  },
  { type: "tel", label: "Phone", placeholder: "+1 555 0100" },
  { type: "date", label: "Cook on", placeholder: "" },
  { type: "file", label: "Recipe photo", placeholder: "" },
] as const;

export const Types: Story = {
  render: (args) => (
    <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
      {TYPES.map(({ type, label, placeholder }) => {
        const id = `story-input-${type}`;
        return (
          <div key={type} className="flex flex-col gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Input
              {...args}
              id={id}
              type={type}
              placeholder={placeholder || undefined}
              autoComplete={type === "password" ? "new-password" : undefined}
            />
          </div>
        );
      })}
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-input-empty">Empty</Label>
        <Input {...args} id="story-input-empty" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-input-filled">With a value</Label>
        <Input
          {...args}
          id="story-input-filled"
          defaultValue="Weeknight Chickpea Curry"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-input-readonly">Read-only</Label>
        <Input
          {...args}
          id="story-input-readonly"
          defaultValue="maria-rossi"
          readOnly
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-input-disabled">Disabled</Label>
        <Input
          {...args}
          id="story-input-disabled"
          defaultValue="Locked while saving"
          disabled
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-input-invalid">Invalid</Label>
        <Input
          {...args}
          id="story-input-invalid"
          defaultValue="a"
          aria-invalid
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-input-required">
          Required
          <span aria-hidden="true" className="text-destructive-text">
            *
          </span>
        </Label>
        <Input {...args} id="story-input-required" required />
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

export const Typing: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("textbox", { name: "Recipe title" });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard("Shakshuka");
    await expect(input).toHaveValue("Shakshuka");
    await expect(args.onChange).toHaveBeenCalledTimes("Shakshuka".length);
  },
};

export const ReadOnly: Story = {
  args: { defaultValue: "Pasta Carbonara", readOnly: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Recipe title" });
    // Read-only stays focusable (and selectable) but does not change.
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard("!!!");
    await expect(input).toHaveValue("Pasta Carbonara");
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Pasta Carbonara" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Recipe title" });
    await expect(input).toBeDisabled();
    // Disabled inputs are skipped in the tab order.
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};

export const Invalid: Story = {
  args: {
    defaultValue: "P",
    "aria-invalid": true,
    "aria-describedby": "story-input-error",
  },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor={args.id}>Recipe title</Label>
      <Input {...args} />
      <p id="story-input-error" className="text-sm text-destructive-text">
        Use at least three characters.
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Recipe title" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "Use at least three characters.",
    );
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = React.useState("");
    const max = 60;
    return (
      <div className="flex max-w-sm flex-col gap-2">
        <Label htmlFor={args.id}>Recipe title</Label>
        <Input
          {...args}
          value={value}
          maxLength={max}
          aria-describedby="story-input-count"
          onChange={(event) => {
            setValue(event.target.value);
            args.onChange?.(event);
          }}
        />
        <p id="story-input-count" className="text-sm text-muted-foreground">
          {value.length}/{max} characters
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Recipe title" }),
      "Dal",
    );
    await expect(canvas.getByText("3/60 characters")).toBeVisible();
  },
};

export const LongValue: Story = {
  args: {
    defaultValue:
      "Slow-Roasted Heirloom Tomato and Caramelised Shallot Galette with Whipped Ricotta and Basil Oil",
  },
};
