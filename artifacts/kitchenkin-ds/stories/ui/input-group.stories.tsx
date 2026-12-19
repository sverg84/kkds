import type { Meta, StoryObj } from "@storybook/react-vite";
import { AtSign, Copy, Search, Send, X } from "lucide-react";
import * as React from "react";
import { expect, fn, userEvent } from "storybook/test";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  Label,
} from "../../src";
import { knownA11yIssue } from "../known-a11y-issues";

const meta = {
  title: "Custom/InputGroup",
  component: InputGroup,
  args: {},
  render: (args) => (
    <div className="max-w-sm">
      <InputGroup {...args}>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search recipes"
          placeholder="Search recipes"
        />
      </InputGroup>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Input or textarea with inline (`inline-start` / `inline-end`) or block (`block-start` / `block-end`) addons: icons, prefix and suffix text, and action buttons. Name the input itself; the wrapper only becomes a `group` when you name it. Icon-only `InputGroupButton`s need an `aria-label`. Clicking an addon (outside a button) focuses the input.",
      },
    },
  },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AddonClickFocusesInput: Story = {
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: "Search recipes" });
    const addon = canvasElement.querySelector<HTMLElement>(
      "[data-slot=input-group-addon]",
    )!;
    await userEvent.click(addon);
    await expect(input).toHaveFocus();
    // Unnamed wrappers add no group role (no screen-reader noise).
    await expect(canvas.queryByRole("group")).toBeNull();
  },
};

export const TextPrefixAndSuffix: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ig-handle">Handle</Label>
        <InputGroup>
          <InputGroupAddon>
            <AtSign aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput id="story-ig-handle" defaultValue="maria-rossi" />
        </InputGroup>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ig-site">Website</Label>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="story-ig-site" placeholder="example" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>.com</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="story-ig-weight">Weight</Label>
        <InputGroup>
          <InputGroupInput
            id="story-ig-weight"
            type="number"
            defaultValue={400}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>grams</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  ),
};

export const InlineEndButtons: Story = {
  render: function Render() {
    const [query, setQuery] = React.useState("carbonara");
    return (
      <div className="flex max-w-sm flex-col gap-4">
        <InputGroup>
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search recipes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label="Clear search"
                onClick={() => setQuery("")}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <InputGroup>
          <InputGroupInput
            aria-label="Share link"
            readOnly
            defaultValue="https://kitchenkin.app/r/pasta-carbonara"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size="xs" variant="secondary">
              <Copy /> Copy
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Search recipes" });
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(input).toHaveValue("");
    await expect(
      canvas.queryByRole("button", { name: "Clear search" }),
    ).toBeNull();
    await expect(canvas.getByRole("button", { name: "Copy" })).toBeVisible();
  },
};

export const ButtonSizes: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      {(["xs", "sm"] as const).map((size) => (
        <InputGroup key={size}>
          <InputGroupInput
            aria-label={`Ingredient (${size})`}
            placeholder="Add an ingredient"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size={size} variant="default">
              Add ({size})
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ))}
      {(["icon-xs", "icon-sm"] as const).map((size) => (
        <InputGroup key={size}>
          <InputGroupInput
            aria-label={`Message (${size})`}
            placeholder="Write a message"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton size={size} aria-label={`Send (${size})`}>
              <Send />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ))}
    </div>
  ),
};

export const KeyboardShortcutHint: Story = {
  render: () => (
    <div className="max-w-sm">
      <InputGroup>
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search recipes"
          aria-keyshortcuts="Meta+K"
          placeholder="Search recipes"
        />
        <InputGroupAddon align="inline-end">
          <kbd className="bg-muted px-1.5 font-sans text-xs text-foreground">
            ⌘K
          </kbd>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};

export const TextareaComposer: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
  args: { "aria-label": "Comment composer" },
  render: (args) => {
    const onSend = fn();
    return (
      <div className="max-w-md">
        <InputGroup {...args}>
          <InputGroupTextarea
            aria-label="Comment"
            placeholder="Share a tip or a tweak you made"
          />
          <InputGroupAddon align="block-end" className="justify-between">
            <InputGroupText>Markdown supported</InputGroupText>
            <InputGroupButton
              size="icon-xs"
              variant="default"
              aria-label="Post comment"
              onClick={onSend}
            >
              <Send />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    );
  },
  play: async ({ canvas }) => {
    // Named wrappers become a group.
    await expect(
      canvas.getByRole("group", { name: "Comment composer" }),
    ).toBeVisible();
    const textarea = canvas.getByRole("textbox", { name: "Comment" });
    await userEvent.click(textarea);
    await userEvent.keyboard("Add chilli flakes{Enter}with the garlic");
    await expect(textarea).toHaveValue("Add chilli flakes\nwith the garlic");
    await expect(
      canvas.getByRole("button", { name: "Post comment" }),
    ).toBeVisible();
  },
};

export const BlockStartHeader: Story = {
  parameters: knownA11yIssue("dark-muted-on-input"),
  render: () => (
    <div className="max-w-md">
      <InputGroup>
        <InputGroupAddon align="block-start" className="border-b">
          <InputGroupText>
            <label htmlFor="story-ig-notes">Cook's notes</label>
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea
          id="story-ig-notes"
          defaultValue="Start the guanciale in a cold pan."
        />
      </InputGroup>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="story-ig-invalid">Handle</Label>
      <InputGroup>
        <InputGroupAddon>
          <AtSign aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          id="story-ig-invalid"
          defaultValue="m"
          aria-invalid
          aria-describedby="story-ig-invalid-error"
        />
      </InputGroup>
      <p id="story-ig-invalid-error" className="text-sm text-destructive-text">
        Use at least three characters.
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Handle" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "Use at least three characters.",
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="max-w-sm">
      <InputGroup data-disabled="true">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search recipes"
          placeholder="Search recipes"
          disabled
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Clear search" disabled>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Search recipes" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Clear search" }),
    ).toBeDisabled();
  },
};

export const NamedGroup: Story = {
  args: { "aria-label": "Recipe search" },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Recipe search" });
    await expect(group).toContainElement(
      canvas.getByRole("textbox", { name: "Search recipes" }),
    );
  },
};
