import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldControl,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Textarea,
} from "../../src";

const meta = {
  title: "Primitives/Dialog",
  component: Dialog,
  args: {
    modal: true,
    onOpenChange: fn(),
  },
  argTypes: {
    modal: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Modal window for a focused task. Focus moves inside on open, Tab stays trapped, Escape or the close button dismisses it, and focus returns to the trigger. Every dialog needs a `DialogTitle`; add a `DialogDescription` when the title alone doesn't explain the task.",
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger render={<Button />}>Edit recipe details</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit recipe details</DialogTitle>
          <DialogDescription>
            Change how this recipe appears in search and on your profile.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm">Pasta Carbonara · Serves 4 · 30 minutes</p>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <DialogClose render={<Button />}>Save changes</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

/**
 * Open from the keyboard, Tab cycles inside the dialog, Escape closes it and
 * focus returns to the trigger.
 */
export const KeyboardAndFocus: Story = {
  ...Playground,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Edit recipe details" });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    const dialog = await body.findByRole("dialog", {
      name: "Edit recipe details",
    });
    await expect(dialog).toHaveAccessibleDescription(
      "Change how this recipe appears in search and on your profile.",
    );
    await expect(args.onOpenChange).toHaveBeenCalledWith(
      true,
      expect.anything(),
    );
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );

    // Three focusable controls (Cancel, Save, Close): Tab past the end and
    // focus wraps around instead of escaping to the page.
    for (let i = 0; i < 5; i++) {
      await userEvent.tab();
      await waitFor(() =>
        expect(dialog).toContainElement(document.activeElement as HTMLElement),
      );
    }
    await userEvent.tab({ shift: true });
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const CloseButton: Story = {
  ...Playground,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Edit recipe details" });

    await userEvent.click(trigger);
    const dialog = await body.findByRole("dialog");
    // The icon-only close button is named by sr-only text.
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

function RenameForm({ onSave }: { onSave: (title: string) => void }) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("Pasta Carbonara");

  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm">
        Recipe title: <span className="font-medium">{title}</span>
      </p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>
          Rename recipe
        </DialogTrigger>
        <DialogContent>
          <form
            className="grid gap-6"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const next = String(data.get("title") ?? "").trim();
              if (next) setTitle(next);
              onSave(next);
              setOpen(false);
            }}
          >
            <DialogHeader>
              <DialogTitle>Rename recipe</DialogTitle>
              <DialogDescription>
                The new title shows everywhere this recipe is shared.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel>Title</FieldLabel>
                <FieldControl
                  render={<Input />}
                  name="title"
                  defaultValue={title}
                  required
                  autoComplete="off"
                />
                <FieldDescription>
                  Keep it under 60 characters.
                </FieldDescription>
              </Field>
              <Field>
                <FieldLabel>Note for followers</FieldLabel>
                <FieldControl
                  render={<Textarea />}
                  name="note"
                  placeholder="Optional"
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" type="button" />}>
                Cancel
              </DialogClose>
              <Button type="submit">Save title</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** A form inside a dialog: labelled fields, submit with Enter, focus returns. */
export const WithForm: Story = {
  render: () => <RenameForm onSave={fn()} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Rename recipe" });

    await userEvent.click(trigger);
    const dialog = await body.findByRole("dialog", { name: "Rename recipe" });
    const input = within(dialog).getByRole("textbox", { name: "Title" });
    await expect(input).toHaveAccessibleDescription(
      "Keep it under 60 characters.",
    );

    await userEvent.clear(input);
    await userEvent.type(input, "Weeknight Carbonara{Enter}");

    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByText("Weeknight Carbonara")).toBeVisible();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

const GUIDELINES = [
  [
    "Credit your sources",
    "If a recipe is adapted from a cookbook, a family member or another site, say so in the description. A short line such as “Adapted from my grandmother's notebook” is enough.",
  ],
  [
    "Use your own photos",
    "Photos should be of food you cooked. Stock images and screenshots from other sites are removed, even when the recipe itself is original.",
  ],
  [
    "List every allergen",
    "Mark dairy, eggs, gluten, nuts, soy, fish and shellfish when an ingredient contains them. Readers filter by allergen, so a missing tag can make someone ill.",
  ],
  [
    "Write steps people can follow",
    "One action per step. Include temperatures, times and the cue to look for, such as “until the edges turn golden”.",
  ],
  [
    "Keep measurements consistent",
    "Pick metric or US units for a recipe and stay with them. The servings stepper scales amounts, so write them for the stated number of servings.",
  ],
  [
    "Be kind in comments",
    "Questions and substitutions are welcome. Personal attacks, spam and off-topic promotion are not.",
  ],
  [
    "Report problems",
    "Use the report link on any recipe or comment. Moderators review reports within two days.",
  ],
] as const;

/** Long content scrolls inside the dialog; the header and actions stay reachable. */
export const LongContent: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger render={<Button variant="outline" />}>
        Read sharing guidelines
      </DialogTrigger>
      <DialogContent
        className="overflow-y-auto"
        // Inline so the cap applies even where story-only utilities aren't generated.
        style={{ maxHeight: "min(36rem, calc(100dvh - 2rem))" }}
      >
        <DialogHeader>
          <DialogTitle>Recipe sharing guidelines</DialogTitle>
          <DialogDescription>
            What we ask of everyone who publishes on KitchenKin.
          </DialogDescription>
        </DialogHeader>
        <ol
          className="grid list-decimal gap-4 pl-5"
          style={{ paddingLeft: "1.25rem" }}
        >
          {GUIDELINES.map(([heading, body]) => (
            <li key={heading}>
              <p className="font-medium">{heading}</p>
              <p className="text-muted-foreground">{body}</p>
              <p className="mt-2 text-muted-foreground">
                Recipes that don't follow this guideline may be hidden until
                they are updated. We'll email you with the reason and what to
                change.
              </p>
            </li>
          ))}
        </ol>
        <DialogFooter>
          <DialogClose render={<Button />}>I understand</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(
      canvas.getByRole("button", { name: "Read sharing guidelines" }),
    );
    const dialog = await body.findByRole("dialog", {
      name: "Recipe sharing guidelines",
    });
    // The popup itself scrolls, and contains focusable buttons, so keyboard
    // users can scroll it too.
    await waitFor(() =>
      expect(dialog.scrollHeight).toBeGreaterThan(dialog.clientHeight),
    );
    const confirm = within(dialog).getByRole("button", {
      name: "I understand",
    });
    confirm.focus();
    await expect(confirm).toHaveFocus();
  },
};

export const WithoutCloseButton: Story = {
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger render={<Button variant="secondary" />}>
        Show tip
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Rest the dough</DialogTitle>
          <DialogDescription>
            Thirty minutes in the fridge relaxes the gluten so the dough rolls
            out without shrinking.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Show tip" }),
    );
    const dialog = await body.findByRole("dialog", { name: "Rest the dough" });
    // The footer's text "Close" button replaces the icon button.
    await expect(
      within(dialog).getAllByRole("button", { name: "Close" }),
    ).toHaveLength(1);
  },
};
