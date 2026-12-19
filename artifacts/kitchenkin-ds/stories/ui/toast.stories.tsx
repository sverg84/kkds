import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button, useToast } from "../../src";
import { knownA11yIssue } from "../known-a11y-issues";

interface ToastTriggerProps {
  /** Text of the trigger button. */
  trigger: string;
  title: string;
  description?: string;
  /** `"error"` styles the toast as an error. */
  type?: "error";
  /** `"high"` announces assertively; use for errors. */
  priority?: "low" | "high";
  /** Adds an Undo action button to the toast. */
  withAction?: boolean;
}

/** A button that calls `useToast().add(...)`, as an app would after an action. */
function ToastTrigger({
  trigger,
  title,
  description,
  type,
  priority,
  withAction,
}: ToastTriggerProps) {
  const toast = useToast();
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.add({
          title,
          description,
          type,
          priority,
          actionProps: withAction
            ? {
                children: "Undo",
                onClick: () => toast.add({ title: "Restored to favorites" }),
              }
            : undefined,
        })
      }
    >
      {trigger}
    </Button>
  );
}

const meta = {
  title: "Custom/Toast",
  component: ToastTrigger,
  args: {
    trigger: "Save recipe",
    title: "Recipe saved",
    description: "Pasta Carbonara is in your recipes.",
    withAction: false,
  },
  argTypes: {
    type: { control: "radio", options: [undefined, "error"] },
    priority: { control: "radio", options: [undefined, "low", "high"] },
  },
  parameters: {
    kkds: { toasts: true },
    docs: {
      description: {
        component:
          'Brief, non-blocking notifications. Wrap the app once in `ToastProvider` and call `useToast().add({ title, description, actionProps, type, priority })`. Toasts are announced in a live region (assertively with `priority: "high"`); timers pause while hovered or focused; F6 moves focus into the toasts; every toast has a labelled Dismiss button. Never put the only path to an action in a toast.',
      },
    },
  },
} satisfies Meta<typeof ToastTrigger>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Toasts render in a portal on `<body>`, outside the story canvas. */
function page(canvasElement: HTMLElement) {
  return within(canvasElement.ownerDocument.body);
}

export const Playground: Story = {};

export const ShowsMessage: Story = {
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save recipe" }));

    // The toast is rendered inside the labelled notifications region.
    const region = await body.findByRole("region", { name: "Notifications" });
    await waitFor(() => expect(region).toHaveTextContent("Recipe saved"));
    await expect(region).toHaveTextContent(
      "Pasta Carbonara is in your recipes.",
    );

    // Base UI keeps Dismiss out of the announcement until focus enters the
    // toasts; F6 moves focus there, and the close button is labelled.
    await userEvent.keyboard("{F6}");
    const close = await body.findByRole("button", {
      name: "Dismiss notification",
    });
    await expect(close).toHaveAccessibleName("Dismiss notification");
    // Wait out the enter transition (it starts at opacity 0).
    await waitFor(() => expect(close).toBeVisible());
  },
};

export const Dismiss: Story = {
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save recipe" }));
    await userEvent.keyboard("{F6}");
    const close = await body.findByRole("button", {
      name: "Dismiss notification",
    });
    await userEvent.click(close);
    await waitFor(() =>
      expect(
        body.queryByText("Pasta Carbonara is in your recipes."),
      ).toBeNull(),
    );
  },
};

export const WithAction: Story = {
  args: {
    trigger: "Remove from favorites",
    title: "Removed from favorites",
    description: undefined,
    withAction: true,
  },
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove from favorites" }),
    );
    await userEvent.keyboard("{F6}");
    const undo = await body.findByRole("button", { name: "Undo" });
    await userEvent.click(undo);
    await waitFor(() =>
      expect(
        body.getByRole("region", { name: "Notifications" }),
      ).toHaveTextContent("Restored to favorites"),
    );
  },
};

export const ErrorToast: Story = {
  parameters: knownA11yIssue("toast-high-priority-hidden-focusable"),
  args: {
    trigger: "Upload photo",
    title: "Upload failed",
    description: "The photo is larger than 10 MB.",
    type: "error",
    priority: "high",
  },
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Upload photo" }));
    const region = await body.findByRole("region", { name: "Notifications" });
    await waitFor(() => expect(region).toHaveTextContent("Upload failed"));
    await expect(
      canvasElement.ownerDocument.querySelector(
        "[data-slot=toast][data-type=error]",
      ),
    ).not.toBeNull();
  },
};

export const Stacked: Story = {
  args: { description: undefined },
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    const button = canvas.getByRole("button", { name: "Save recipe" });
    await userEvent.click(button);
    await userEvent.click(button);
    await userEvent.click(button);
    await waitFor(() =>
      expect(
        canvasElement.ownerDocument.querySelectorAll("[data-slot=toast]")
          .length,
      ).toBeGreaterThanOrEqual(3),
    );
    await expect(
      body.getByRole("region", { name: "Notifications" }),
    ).toBeInTheDocument();
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save recipe" }));
    await waitFor(() =>
      expect(
        page(canvasElement).getByRole("region", { name: "Notifications" }),
      ).toHaveTextContent("Recipe saved"),
    );
  },
};
