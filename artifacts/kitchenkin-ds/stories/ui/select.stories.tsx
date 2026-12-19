import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../../src";
import { CUISINES } from "../fixtures";
import { knownA11yIssue } from "../known-a11y-issues";

const meta = {
  title: "Primitives/Select",
  component: Select,
  args: {
    onValueChange: fn(),
  },
  argTypes: {
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
    defaultValue: { control: "select", options: CUISINES },
  },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor="story-select">Cuisine</Label>
      <Select {...args}>
        <SelectTrigger id="story-select" className="w-56">
          <SelectValue placeholder="Choose a cuisine" />
        </SelectTrigger>
        <SelectContent>
          {CUISINES.map((cuisine) => (
            <SelectItem key={cuisine} value={cuisine}>
              {cuisine}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Closed list of predefined options (Base UI Select). The trigger is a `combobox` that opens a `listbox`; Arrow keys move, Enter/Space picks, Escape closes, and typing jumps to a matching option. Use `Combobox` when people need to filter by typing. Label the trigger with `Label htmlFor` + `id` on `SelectTrigger`.",
      },
    },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = within(document.body);

export const Playground: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
};

export const ManyOptions: Story = {
  parameters: knownA11yIssue("dark-accent-highlight"),
  args: { defaultValue: "Italian" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Cuisine" });
    await expect(trigger).toHaveTextContent("Italian");
    await userEvent.click(trigger);
    const listbox = await body.findByRole("listbox");
    await expect(within(listbox).getAllByRole("option")).toHaveLength(
      CUISINES.length,
    );
    await expect(
      within(listbox).getByRole("option", { name: "Italian" }),
    ).toHaveAttribute("aria-selected", "true");
  },
};

export const KeyboardSelection: Story = {
  args: { defaultValue: "French" },
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole("combobox", { name: "Cuisine" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    // ArrowDown opens the list with the current value highlighted.
    await userEvent.keyboard("{ArrowDown}");
    await body.findByRole("listbox");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() =>
      expect(body.getByRole("option", { name: "French" })).toHaveFocus(),
    );

    // Arrow to the next option and pick it with Enter.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(body.getByRole("option", { name: "Greek" })).toHaveFocus(),
    );
    await userEvent.keyboard("{Enter}");

    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "false"),
    );
    await expect(trigger).toHaveTextContent("Greek");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      "Greek",
      expect.anything(),
    );
    // Focus returns to the trigger.
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const EscapeCloses: Story = {
  args: { defaultValue: "Thai" },
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole("combobox", { name: "Cuisine" });
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await body.findByRole("listbox");
    await userEvent.keyboard("{ArrowDown}{Escape}");
    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "false"),
    );
    await expect(trigger).toHaveTextContent("Thai");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-end gap-4">
      {(["sm", "default"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <Label htmlFor={`story-select-${size}`}>
            {size === "sm" ? "Small" : "Default"}
          </Label>
          <Select {...args} defaultValue="Korean">
            <SelectTrigger
              id={`story-select-${size}`}
              size={size}
              className="w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CUISINES.map((cuisine) => (
                <SelectItem key={cuisine} value={cuisine}>
                  {cuisine}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  ),
};

const COURSES = {
  starters: ["Bruschetta", "Gazpacho", "Spring rolls"],
  mains: ["Pasta Carbonara", "Chickpea Curry", "Pad Thai"],
};

export const GroupedWithDisabledItem: Story = {
  parameters: knownA11yIssue(
    "dark-muted-on-input",
    "dark-accent-highlight",
    "select-separator-in-listbox",
  ),
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor="story-select-course">Dish</Label>
      <Select {...args}>
        <SelectTrigger id="story-select-course" className="w-56">
          <SelectValue placeholder="Choose a dish" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Starters</SelectLabel>
            {COURSES.starters.map((dish) => (
              <SelectItem key={dish} value={dish}>
                {dish}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Mains</SelectLabel>
            {COURSES.mains.map((dish) => (
              <SelectItem key={dish} value={dish}>
                {dish}
              </SelectItem>
            ))}
            <SelectItem value="Beef Wellington" disabled>
              Beef Wellington (sold out)
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Dish" }));
    const listbox = await body.findByRole("listbox");
    await expect(
      within(listbox).getByRole("group", { name: "Starters" }),
    ).toBeVisible();
    await expect(
      within(listbox).getByRole("group", { name: "Mains" }),
    ).toBeVisible();
    await expect(
      within(listbox).getByRole("option", {
        name: "Beef Wellington (sold out)",
      }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

export const Placeholder: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("combobox", { name: "Cuisine" }),
    ).toHaveTextContent("Choose a cuisine");
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Mexican" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Cuisine" });
    await expect(trigger).toBeDisabled();
    await userEvent.click(trigger, { pointerEventsCheck: 0 });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "Mexican" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Cuisine" });
    await expect(trigger).toHaveAttribute("aria-readonly", "true");
  },
};

export const Required: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
  args: { required: true },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor="story-select-required">
        Cuisine
        <span aria-hidden="true" className="text-destructive-text">
          *
        </span>
      </Label>
      <Select {...args}>
        <SelectTrigger id="story-select-required" className="w-56">
          <SelectValue placeholder="Choose a cuisine" />
        </SelectTrigger>
        <SelectContent>
          {CUISINES.map((cuisine) => (
            <SelectItem key={cuisine} value={cuisine}>
              {cuisine}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("combobox", { name: /Cuisine/ }),
    ).toHaveAttribute("aria-required", "true");
  },
};

export const Invalid: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
  render: (args) => (
    <div className="flex flex-col gap-2">
      <Label htmlFor="story-select-invalid">Cuisine</Label>
      <Select {...args}>
        <SelectTrigger
          id="story-select-invalid"
          className="w-56"
          aria-invalid
          aria-describedby="story-select-error"
        >
          <SelectValue placeholder="Choose a cuisine" />
        </SelectTrigger>
        <SelectContent>
          {CUISINES.map((cuisine) => (
            <SelectItem key={cuisine} value={cuisine}>
              {cuisine}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p id="story-select-error" className="text-sm text-destructive-text">
        Choose a cuisine to publish this recipe.
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("combobox", { name: "Cuisine" });
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAccessibleDescription(
      "Choose a cuisine to publish this recipe.",
    );
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = React.useState<string | null>("Japanese");
    return (
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-select-controlled">Cuisine</Label>
        <Select
          {...args}
          value={value}
          onValueChange={(next, details) => {
            setValue(next as string | null);
            args.onValueChange?.(next, details);
          }}
        >
          <SelectTrigger id="story-select-controlled" className="w-56">
            <SelectValue placeholder="Choose a cuisine" />
          </SelectTrigger>
          <SelectContent>
            {CUISINES.map((cuisine) => (
              <SelectItem key={cuisine} value={cuisine}>
                {cuisine}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground" data-testid="status">
          Showing {value ?? "all"} recipes
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Cuisine" }));
    await userEvent.click(
      await body.findByRole("option", { name: "Peruvian" }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId("status")).toHaveTextContent(
        "Showing Peruvian recipes",
      ),
    );
  },
};

const LONG_OPTIONS = {
  quick: "Quick: ready in 20 minutes or less, with minimal washing up",
  weekend: "Weekend project: slow braises, laminated doughs, and long ferments",
  batch: "Batch cooking: freezes well and reheats for weekday lunches",
};

export const LongOptions: Story = {
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label htmlFor="story-select-long">Cooking style</Label>
      <Select {...args} items={LONG_OPTIONS} defaultValue="weekend">
        <SelectTrigger id="story-select-long" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(LONG_OPTIONS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    // `items` maps the stored value to its visible label in the trigger.
    await expect(
      canvas.getByRole("combobox", { name: "Cooking style" }),
    ).toHaveTextContent(LONG_OPTIONS.weekend);
  },
};
