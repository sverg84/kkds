import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
  Label,
  Switch,
} from "../../src";

const SIZES = ["sm", "default"] as const;

const meta = {
  title: "Primitives/Switch",
  component: Switch,
  args: {
    id: "story-switch",
    size: "default",
    onCheckedChange: fn(),
  },
  argTypes: {
    size: { control: "radio", options: SIZES },
    defaultChecked: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
  },
  render: (args) => (
    <div className="flex max-w-sm items-center justify-between gap-6">
      <Label htmlFor={args.id}>Notifications</Label>
      <Switch {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "On/off setting that applies immediately. Prefer `Checkbox` for opt-ins submitted with a form and `Toggle` for pressed toolbar buttons. Label it with `Label htmlFor` or `aria-labelledby`; an invisible hit area extends the track for touch. Space toggles.",
      },
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <div key={size} className="flex items-center gap-6">
          {[false, true].map((checked) => {
            const id = `story-switch-${size}-${checked ? "on" : "off"}`;
            return (
              <div key={id} className="flex items-center gap-2">
                <Switch
                  {...args}
                  id={id}
                  size={size}
                  defaultChecked={checked}
                />
                <Label htmlFor={id}>
                  {size === "sm" ? "Small" : "Default"},{" "}
                  {checked ? "on" : "off"}
                </Label>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4">
      {[
        { id: "story-sw-off", label: "Off", props: {} },
        { id: "story-sw-on", label: "On", props: { defaultChecked: true } },
        {
          id: "story-sw-disabled",
          label: "Disabled",
          props: { disabled: true },
        },
        {
          id: "story-sw-disabled-on",
          label: "Disabled and on",
          props: { disabled: true, defaultChecked: true },
        },
        {
          id: "story-sw-readonly",
          label: "Read-only",
          props: { readOnly: true, defaultChecked: true },
        },
        {
          id: "story-sw-invalid",
          label: "Invalid",
          props: { "aria-invalid": true },
        },
      ].map(({ id, label, props }) => (
        <div key={id} className="flex items-center justify-between gap-6">
          <Label htmlFor={id}>{label}</Label>
          <Switch {...args} id={id} {...props} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("switch", { name: "Off" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(canvas.getByRole("switch", { name: "On" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(
      canvas.getByRole("switch", { name: "Disabled" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      canvas.getByRole("switch", { name: "Read-only" }),
    ).toHaveAttribute("aria-readonly", "true");
    await expect(
      canvas.getByRole("switch", { name: "Invalid" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

export const KeyboardToggle: Story = {
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);
  },
};

export const LabelClickToggles: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Notifications"));
    await expect(
      canvas.getByRole("switch", { name: "Notifications" }),
    ).toHaveAttribute("aria-checked", "true");
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("switch", { name: "Notifications" });
    await userEvent.click(toggle, { pointerEventsCheck: 0 });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [checked, setChecked] = React.useState(true);
    return (
      <div className="flex max-w-sm flex-col gap-3">
        <div className="flex items-center justify-between gap-6">
          <Label htmlFor="story-metric">Metric units</Label>
          <Switch
            {...args}
            id="story-metric"
            checked={checked}
            onCheckedChange={(next, details) => {
              setChecked(next);
              args.onCheckedChange?.(next, details);
            }}
          />
        </div>
        <p className="text-sm text-muted-foreground" data-testid="status">
          Quantities show in{" "}
          {checked ? "grams and millilitres" : "cups and ounces"}.
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("status")).toHaveTextContent(
      "grams and millilitres",
    );
    await userEvent.click(canvas.getByRole("switch", { name: "Metric units" }));
    await expect(canvas.getByTestId("status")).toHaveTextContent(
      "cups and ounces",
    );
  },
};

export const WithDescription: Story = {
  render: (args) => (
    <FieldGroup className="max-w-md">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="story-sync">Background sync</FieldLabel>
          <FieldDescription id="story-sync-description">
            Keep saved recipes available offline. Uses mobile data when Wi-Fi is
            off.
          </FieldDescription>
        </FieldContent>
        <Switch
          {...args}
          id="story-sync"
          aria-describedby="story-sync-description"
        />
      </Field>
      <Field orientation="horizontal">
        <Switch
          {...args}
          id="story-updates"
          aria-labelledby="story-updates-title"
          aria-describedby="story-updates-description"
          defaultChecked
        />
        <FieldContent>
          <FieldTitle id="story-updates-title">Product updates</FieldTitle>
          <FieldDescription id="story-updates-description">
            Monthly product and release notes.
          </FieldDescription>
        </FieldContent>
      </Field>
    </FieldGroup>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("switch", { name: "Background sync" }),
    ).toHaveAccessibleDescription(
      "Keep saved recipes available offline. Uses mobile data when Wi-Fi is off.",
    );
    await expect(
      canvas.getByRole("switch", { name: "Product updates" }),
    ).toHaveAccessibleDescription("Monthly product and release notes.");
  },
};

export const SettingsList: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-4">
      {[
        ["story-set-1", "New recipes from cooks I follow", true],
        ["story-set-2", "Comments on my recipes", true],
        ["story-set-3", "Weekly meal-plan reminder", false],
        ["story-set-4", "Seasonal ingredient tips", false],
      ].map(([id, label, on]) => (
        <div
          key={id as string}
          className="flex items-center justify-between gap-6"
        >
          <Label htmlFor={id as string}>{label}</Label>
          <Switch {...args} id={id as string} defaultChecked={on as boolean} />
        </div>
      ))}
    </div>
  ),
};
