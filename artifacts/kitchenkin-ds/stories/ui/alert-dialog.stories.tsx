import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LogOut, Trash2 } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "../../src";

interface ConfirmProps {
  size?: "default" | "sm";
  onConfirm?: () => void;
  onOpenChange?: (open: boolean) => void;
  withMedia?: boolean;
}

/**
 * The action button doesn't close the dialog by itself (it may need to wait
 * for a request), so the story controls `open` and closes after confirming.
 */
function DeleteRecipe({
  size = "default",
  onConfirm,
  onOpenChange,
  withMedia,
}: ConfirmProps) {
  const [open, setOpen] = React.useState(false);
  const [deleted, setDeleted] = React.useState(false);

  return (
    <div className="flex flex-col items-start gap-3">
      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange?.(next);
        }}
      >
        <AlertDialogTrigger render={<Button variant="destructive" />}>
          <Trash2 /> Delete recipe
        </AlertDialogTrigger>
        <AlertDialogContent size={size}>
          <AlertDialogHeader>
            {withMedia ? (
              <AlertDialogMedia>
                <Trash2 aria-hidden />
              </AlertDialogMedia>
            ) : null}
            <AlertDialogTitle>Delete “Pasta Carbonara”?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the recipe, its photos and 12 comments.
              You can't undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep recipe</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                onConfirm?.();
                setDeleted(true);
                setOpen(false);
              }}
            >
              Delete recipe
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {deleted ? "Recipe deleted." : ""}
      </p>
    </div>
  );
}

const meta = {
  title: "Primitives/AlertDialog",
  component: DeleteRecipe,
  args: {
    size: "default",
    withMedia: false,
    onConfirm: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    size: { control: "radio", options: ["default", "sm"] },
    withMedia: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Interrupts the user to confirm a destructive or irreversible action. Rendered with `role="alertdialog"`: it can\'t be dismissed by clicking outside, and the safe choice (Cancel) comes first in the tab order. Escape cancels.',
      },
    },
  },
} satisfies Meta<typeof DeleteRecipe>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Confirming runs the action and closes; focus returns to the trigger. */
export const DestructiveConfirm: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Delete recipe" });

    await userEvent.click(trigger);
    const dialog = await body.findByRole("alertdialog", {
      name: "Delete “Pasta Carbonara”?",
    });
    await expect(dialog).toHaveAccessibleDescription(
      "This permanently removes the recipe, its photos and 12 comments. You can't undo this.",
    );

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Delete recipe" }),
    );
    await expect(args.onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
    await expect(canvas.getByText("Recipe deleted.")).toBeVisible();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/**
 * Keyboard: Enter opens, focus lands inside, Tab is trapped between the two
 * actions, and Escape cancels without running the action.
 */
export const KeyboardAndFocus: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Delete recipe" });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    const dialog = await body.findByRole("alertdialog");
    await waitFor(() =>
      expect(dialog).toContainElement(document.activeElement as HTMLElement),
    );

    for (let i = 0; i < 4; i++) {
      await userEvent.tab();
      await waitFor(() =>
        expect(dialog).toContainElement(document.activeElement as HTMLElement),
      );
    }

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Cancel: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Delete recipe" });

    await userEvent.click(trigger);
    const dialog = await body.findByRole("alertdialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Keep recipe" }),
    );
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Small: Story = {
  args: { size: "sm" },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Delete recipe" }),
    );
    const dialog = await within(document.body).findByRole("alertdialog");
    await expect(dialog).toHaveAttribute("data-size", "sm");
  },
};

export const WithMedia: Story = {
  args: { withMedia: true },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Delete recipe" }),
    );
    await within(document.body).findByRole("alertdialog", {
      name: "Delete “Pasta Carbonara”?",
    });
  },
};

/** A non-destructive confirmation uses the default action variant. */
export const NonDestructive: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        <LogOut /> Sign out
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Sign out of KitchenKin?</AlertDialogTitle>
          <AlertDialogDescription>
            Your shopping list stays saved to your account.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Stay signed in</AlertDialogCancel>
          <AlertDialogCancel variant="default">Sign out</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Sign out" }),
    );
    const dialog = await body.findByRole("alertdialog", {
      name: "Sign out of KitchenKin?",
    });
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Sign out" }),
    );
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
  },
};
