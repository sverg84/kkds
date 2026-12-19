import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { ThemeToggle, useTheme } from "../../src";

/** Shows what `useTheme()` returns, next to the toggle. */
function CurrentTheme() {
  const { theme, resolvedTheme, systemTheme } = useTheme();
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-muted-foreground">Preference</dt>
      <dd data-testid="theme-preference">{theme ?? "—"}</dd>
      <dt className="text-muted-foreground">Applied</dt>
      <dd data-testid="theme-applied">{resolvedTheme ?? "—"}</dd>
      <dt className="text-muted-foreground">System</dt>
      <dd>{systemTheme ?? "—"}</dd>
    </dl>
  );
}

const meta = {
  title: "Custom/Theme",
  component: ThemeToggle,
  args: {
    label: "Color theme",
    align: "start",
  },
  argTypes: {
    align: { control: "radio", options: ["start", "center", "end"] },
  },
  render: (args) => (
    <div className="flex flex-col gap-6">
      <ThemeToggle {...args} />
      <CurrentTheme />
    </div>
  ),
  parameters: {
    // The story renders its own ThemeProvider, so the toolbar theme is not applied.
    kkds: { themeProvider: true },
    docs: {
      description: {
        component:
          "`ThemeToggle` is an icon button that opens a Light / Dark / System menu of radio items. `ThemeProvider` stores the choice in `localStorage` and keeps `<html>`'s `.dark` class and `color-scheme` in sync. Render `ThemeScript` in `<head>` so the theme applies before first paint.",
      },
    },
  },
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Menus portal to `<body>`, outside the story canvas. */
function page(canvasElement: HTMLElement) {
  return within(canvasElement.ownerDocument.body);
}

async function choose(
  canvasElement: HTMLElement,
  label: string,
  option: string,
) {
  const body = page(canvasElement);
  await userEvent.click(body.getByRole("button", { name: label }));
  await userEvent.click(
    await body.findByRole("menuitemradio", { name: option }),
  );
  await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
}

export const Playground: Story = {};

export const MenuOpen: Story = {
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    // Start from a known preference.
    await choose(canvasElement, "Color theme", "Light");

    const trigger = canvas.getByRole("button", { name: "Color theme" });
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await userEvent.click(trigger);
    await body.findByRole("menu");
    const items = body.getAllByRole("menuitemradio");
    await expect(items.map((item) => item.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
    await expect(
      body.getByRole("menuitemradio", { name: "Light" }),
    ).toHaveAttribute("aria-checked", "true");
    await expect(
      body.getByRole("group", { name: "Color theme" }),
    ).toBeInTheDocument();
    // Left open, so axe checks the open menu too.
  },
};

export const ChooseDarkThenLight: Story = {
  play: async ({ canvas, canvasElement }) => {
    const root = canvasElement.ownerDocument.documentElement;
    await choose(canvasElement, "Color theme", "Light");
    await expect(root).not.toHaveClass("dark");

    await choose(canvasElement, "Color theme", "Dark");
    await expect(root).toHaveClass("dark");
    await expect(root.style.colorScheme).toBe("dark");
    await expect(canvas.getByTestId("theme-preference")).toHaveTextContent(
      "dark",
    );
    await expect(canvas.getByTestId("theme-applied")).toHaveTextContent("dark");

    // Leave <html> light for the next story.
    await choose(canvasElement, "Color theme", "Light");
    await expect(root).not.toHaveClass("dark");
    await expect(root.style.colorScheme).toBe("light");
    await expect(canvas.getByTestId("theme-preference")).toHaveTextContent(
      "light",
    );
  },
};

export const KeyboardNavigation: Story = {
  play: async ({ canvas, canvasElement }) => {
    const body = page(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Color theme" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await body.findByRole("menu");
    await userEvent.keyboard("{ArrowDown}");
    const first = canvasElement.ownerDocument.activeElement;
    await expect(first).toHaveAttribute("role", "menuitemradio");
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvasElement.ownerDocument.activeElement).not.toBe(first);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

export const CustomLabel: Story = {
  args: { label: "Appearance" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Appearance" }),
    ).toBeVisible();
  },
};
