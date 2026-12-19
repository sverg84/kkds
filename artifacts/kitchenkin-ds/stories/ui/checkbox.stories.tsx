import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "../../src";

const meta = {
  title: "Primitives/Checkbox",
  component: Checkbox,
  args: {
    onCheckedChange: fn(),
  },
  argTypes: {
    defaultChecked: { control: "boolean" },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
    readOnly: { control: "boolean" },
  },
  render: (args) => (
    <label className="flex items-center gap-2 text-sm">
      <Checkbox {...args} /> Email me new recipes
    </label>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Binary choice for forms and checklists. Label it by wrapping it in a `<label>` (the whole row becomes the target) or pair it with `FieldLabel` + `id`. The border meets 3:1 non-text contrast, the checked state adds a check mark (not colour alone), and an invisible hit area extends the 16px box for touch. Space toggles.",
      },
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3 text-sm">
      <label className="flex items-center gap-2">
        <Checkbox {...args} /> Unchecked
      </label>
      <label className="flex items-center gap-2">
        <Checkbox {...args} defaultChecked /> Checked
      </label>
      <label className="flex items-center gap-2">
        <Checkbox {...args} disabled /> Disabled
      </label>
      <label className="flex items-center gap-2">
        <Checkbox {...args} disabled defaultChecked /> Disabled and checked
      </label>
      <label className="flex items-center gap-2">
        <Checkbox {...args} readOnly defaultChecked /> Read-only and checked
      </label>
      <label className="flex items-center gap-2">
        <Checkbox {...args} aria-invalid /> Invalid
      </label>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", { name: "Unchecked" }),
    ).toHaveAttribute("aria-checked", "false");
    await expect(
      canvas.getByRole("checkbox", { name: "Checked" }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      canvas.getByRole("checkbox", { name: "Disabled" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("checkbox", { name: "Read-only and checked" }),
    ).toHaveAttribute("aria-readonly", "true");
    await expect(
      canvas.getByRole("checkbox", { name: "Invalid" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

export const KeyboardToggle: Story = {
  play: async ({ canvas, args }) => {
    const checkbox = canvas.getByRole("checkbox", {
      name: "Email me new recipes",
    });
    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(checkbox).toHaveAttribute("aria-checked", "true");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);
  },
};

export const LabelClickToggles: Story = {
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", {
      name: "Email me new recipes",
    });
    // The wrapping label is part of the hit target.
    await userEvent.click(canvas.getByText("Email me new recipes"));
    await expect(checkbox).toHaveAttribute("aria-checked", "true");
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const checkbox = canvas.getByRole("checkbox", {
      name: "Email me new recipes",
    });
    await userEvent.click(checkbox, { pointerEventsCheck: 0 });
    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const Required: Story = {
  args: { required: true },
  render: (args) => (
    <label className="flex items-center gap-2 text-sm">
      <Checkbox {...args} /> I accept the community guidelines
      <span aria-hidden="true" className="text-destructive-text">
        *
      </span>
    </label>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", {
        name: /I accept the community guidelines/,
      }),
    ).toHaveAttribute("aria-required", "true");
  },
};

export const WithFieldLabel: Story = {
  render: (args) => (
    <Field orientation="horizontal">
      <Checkbox {...args} id="story-terms" />
      <FieldLabel htmlFor="story-terms">
        Accept the community guidelines
      </FieldLabel>
    </Field>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", {
      name: "Accept the community guidelines",
    });
    await userEvent.click(canvas.getByText("Accept the community guidelines"));
    await expect(checkbox).toHaveAttribute("aria-checked", "true");
  },
};

export const WithDescription: Story = {
  render: (args) => (
    <Field orientation="horizontal" className="max-w-sm">
      <Checkbox
        {...args}
        id="story-digest"
        aria-describedby="story-digest-description"
        defaultChecked
      />
      <FieldContent>
        <FieldLabel htmlFor="story-digest">Weekly digest</FieldLabel>
        <FieldDescription id="story-digest-description">
          A Sunday email with five recipes picked from the cooks you follow.
        </FieldDescription>
      </FieldContent>
    </Field>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", { name: "Weekly digest" }),
    ).toHaveAccessibleDescription(
      "A Sunday email with five recipes picked from the cooks you follow.",
    );
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [checked, setChecked] = React.useState(false);
    return (
      <div className="flex flex-col gap-3 text-sm">
        <label className="flex items-center gap-2">
          <Checkbox
            {...args}
            checked={checked}
            onCheckedChange={(next, details) => {
              setChecked(next);
              args.onCheckedChange?.(next, details);
            }}
          />
          Mark as made
        </label>
        <p className="text-muted-foreground" data-testid="status">
          {checked ? "You have made this recipe." : "Not made yet."}
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Mark as made" }),
    );
    await expect(canvas.getByTestId("status")).toHaveTextContent(
      "You have made this recipe.",
    );
  },
};

const SHOPPING = [
  "400 g spaghetti",
  "150 g guanciale",
  "4 egg yolks",
  "1 whole egg",
  "1/2 cup Pecorino Romano, finely grated",
  "Black pepper, to taste",
];

export const Checklist: Story = {
  render: (args) => (
    <FieldSet className="max-w-sm">
      <FieldLegend variant="label">Shopping list</FieldLegend>
      <div className="flex flex-col gap-3 text-sm">
        {SHOPPING.map((item, i) => (
          <label key={item} className="flex items-center gap-2">
            <Checkbox {...args} defaultChecked={i < 2} /> {item}
          </label>
        ))}
      </div>
    </FieldSet>
  ),
};

export const LongLabel: Story = {
  render: (args) => (
    <label className="flex max-w-xs items-start gap-2 text-sm leading-snug">
      <Checkbox {...args} className="mt-0.5" />
      Send me a reminder the evening before I planned to cook, including the
      full shopping list and any prep I can do ahead of time
    </label>
  ),
};
