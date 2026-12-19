import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Button,
  Field,
  FieldControl,
  FieldLabel,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../../src";

const SIDES = ["top", "right", "bottom", "left"] as const;

const meta = {
  title: "Primitives/Popover",
  component: Popover,
  args: {
    onOpenChange: fn(),
  },
  argTypes: {
    modal: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Non-modal floating panel anchored to a trigger, for short supplementary content or a small form. Focus moves into the panel on open; Escape or a click outside closes it and returns focus to the trigger. Use `Dialog` for tasks that need the user's full attention.",
      },
    },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger render={<Button variant="outline" />}>
        Adjust servings
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Servings</PopoverTitle>
          <PopoverDescription>
            Ingredient amounts scale to match.
          </PopoverDescription>
        </PopoverHeader>
        <Field orientation="horizontal">
          <FieldLabel>People</FieldLabel>
          <FieldControl
            render={<Input />}
            type="number"
            min={1}
            max={24}
            defaultValue={4}
          />
        </Field>
      </PopoverContent>
    </Popover>
  ),
};

/** Opens from the trigger, focus moves inside, Escape closes and returns focus. */
export const OpenAndClose: Story = {
  ...Playground,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Adjust servings" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    const popover = await body.findByRole("dialog", { name: "Servings" });
    await expect(popover).toHaveAccessibleDescription(
      "Ingredient amounts scale to match.",
    );
    await expect(args.onOpenChange).toHaveBeenCalledWith(
      true,
      expect.anything(),
    );
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() =>
      expect(popover).toContainElement(document.activeElement as HTMLElement),
    );

    const input = within(popover).getByRole("spinbutton", { name: "People" });
    await userEvent.clear(input);
    await userEvent.type(input, "6");
    await expect(input).toHaveValue(6);

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

/** Clicking outside dismisses a non-modal popover. */
export const ClickOutside: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-6">
      <Popover {...args}>
        <PopoverTrigger render={<Button variant="outline" />}>
          Adjust servings
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Servings</PopoverTitle>
            <PopoverDescription>
              Ingredient amounts scale to match.
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <p className="text-sm text-muted-foreground">Ingredients for 4 people</p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(
      canvas.getByRole("button", { name: "Adjust servings" }),
    );
    await body.findByRole("dialog", { name: "Servings" });
    await userEvent.click(canvas.getByText("Ingredients for 4 people"));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
  },
};

/** Placement on each side of the trigger. Open one to see it. */
export const Sides: Story = {
  render: (args) => (
    <div
      className="flex flex-wrap items-center gap-3"
      style={{ padding: "6rem 1rem" }}
    >
      {SIDES.map((side) => (
        <Popover key={side} {...args}>
          <PopoverTrigger render={<Button variant="outline" />}>
            {side[0].toUpperCase() + side.slice(1)}
          </PopoverTrigger>
          <PopoverContent side={side} className="w-56">
            <PopoverHeader>
              <PopoverTitle>Opens {side}</PopoverTitle>
              <PopoverDescription>
                Flips if there isn't room.
              </PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Right" }));
    const popover = await within(document.body).findByRole("dialog", {
      name: "Opens right",
    });
    await waitFor(() =>
      expect(popover).toHaveAttribute(
        "data-side",
        expect.stringMatching(/right|left/),
      ),
    );
  },
};

/** An icon-only trigger, e.g. a "what's this?" hint next to a label. */
export const IconTrigger: Story = {
  render: (args) => (
    <div className="flex items-center gap-1 text-sm">
      <span>Prep time</span>
      <Popover {...args}>
        <PopoverTrigger
          render={
            <Button variant="ghost" size="icon" aria-label="About prep time" />
          }
        >
          <Info />
        </PopoverTrigger>
        <PopoverContent side="top" className="w-64">
          <PopoverDescription>
            Hands-on time before cooking starts: chopping, measuring and
            marinating.
          </PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "About prep time" });
    await userEvent.click(trigger);
    await within(document.body).findByText(
      /Hands-on time before cooking starts/,
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
