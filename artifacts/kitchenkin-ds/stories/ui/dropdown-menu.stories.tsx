import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Copy,
  MoreHorizontal,
  Pencil,
  Printer,
  Share2,
  Trash2,
} from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../src";
import { knownA11yIssue } from "../known-a11y-issues";

const meta = {
  title: "Primitives/DropdownMenu",
  component: DropdownMenu,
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
          "A menu of actions opened from a button. Enter, Space or ArrowDown opens it on the first item; arrow keys move between items, typing jumps to a matching item, and Escape closes it and returns focus to the trigger. Group related items under a `DropdownMenuLabel` inside a `DropdownMenuGroup`.",
      },
    },
  },
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Recipe actions
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem>
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Share2 /> Share
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

/** Enter opens on the first item, arrows move, Escape closes and returns focus. */
export const KeyboardNavigation: Story = {
  ...Playground,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Recipe actions" });
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    const menu = await body.findByRole("menu");
    await expect(args.onOpenChange).toHaveBeenCalledWith(
      true,
      expect.anything(),
    );
    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "true"),
    );
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Edit" }),
      ).toHaveFocus(),
    );

    await userEvent.keyboard("{ArrowDown}");
    await expect(
      within(menu).getByRole("menuitem", { name: "Duplicate" }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await expect(
      within(menu).getByRole("menuitem", { name: "Delete" }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(
      within(menu).getByRole("menuitem", { name: "Share" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(
      within(menu).getByRole("menuitem", { name: "Edit" }),
    ).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(
      within(menu).getByRole("menuitem", { name: "Delete" }),
    ).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
};

/** ArrowDown on the trigger opens the menu too. */
export const OpenWithArrowDown: Story = {
  ...Playground,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Recipe actions" });

    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const menu = await body.findByRole("menu");
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement),
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

function RecipeViewMenu({ onSelect }: { onSelect: (action: string) => void }) {
  const [showNutrition, setShowNutrition] = React.useState(true);
  const [showTips, setShowTips] = React.useState(false);
  const [units, setUnits] = React.useState("metric");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        View options
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Recipe</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => onSelect("print")}>
            <Printer /> Print
            <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onSelect("copy-link")}>
            <Copy /> Copy link
            <DropdownMenuShortcut>⌘L</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <Share2 /> Share to group
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={showNutrition}
            onCheckedChange={setShowNutrition}
          >
            Nutrition facts
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={showTips}
            onCheckedChange={setShowTips}
          >
            Cook's tips
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem checked disabled>
            Ingredients
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Units</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={units} onValueChange={setUnits}>
            <DropdownMenuRadioItem value="metric">
              Metric (g, ml)
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="us">
              US (cups, oz)
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="imperial" disabled>
              Imperial
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Text size</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={() => onSelect("text-default")}>
              Default
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSelect("text-large")}>
              Large
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSelect("text-larger")}>
              Larger
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Labelled groups, shortcuts, checkbox and radio items, disabled items and a
 * submenu.
 */
export const GroupsCheckboxesAndRadios: Story = {
  parameters: knownA11yIssue("dark-accent-highlight"),
  render: () => <RecipeViewMenu onSelect={fn()} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "View options" }));
    const menu = await body.findByRole("menu");
    const m = within(menu);

    // Groups are named by their labels.
    const recipeGroup = m.getByRole("group", { name: "Recipe" });
    await expect(
      within(recipeGroup).getByRole("menuitem", { name: /Print/ }),
    ).toBeInTheDocument();
    const units = m.getByRole("group", { name: "Units" });
    await expect(within(units).getAllByRole("menuitemradio")).toHaveLength(3);

    const nutrition = m.getByRole("menuitemcheckbox", {
      name: "Nutrition facts",
    });
    await expect(nutrition).toHaveAttribute("aria-checked", "true");
    await userEvent.click(nutrition);
    await waitFor(() =>
      expect(nutrition).toHaveAttribute("aria-checked", "false"),
    );

    const us = m.getByRole("menuitemradio", { name: "US (cups, oz)" });
    await userEvent.click(us);
    await waitFor(() => expect(us).toHaveAttribute("aria-checked", "true"));
    await expect(
      m.getByRole("menuitemradio", { name: "Metric (g, ml)" }),
    ).toHaveAttribute("aria-checked", "false");

    await expect(
      m.getByRole("menuitem", { name: "Share to group" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(
      m.getByRole("menuitemradio", { name: "Imperial" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

/**
 * Arrow keys reach disabled items (announced as unavailable) but Enter does
 * nothing; ArrowRight opens a submenu and ArrowLeft closes it.
 */
export const DisabledItemsAndSubmenu: Story = {
  render: () => <RecipeViewMenu onSelect={fn()} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "View options" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");

    const menu = await body.findByRole("menu");
    const m = within(menu);
    await waitFor(() =>
      expect(m.getByRole("menuitem", { name: /Print/ })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowDown}");
    await expect(m.getByRole("menuitem", { name: /Copy link/ })).toHaveFocus();
    // Disabled items stay focusable, so they're discoverable, but can't be
    // activated: Enter leaves the menu open.
    await userEvent.keyboard("{ArrowDown}");
    const share = m.getByRole("menuitem", { name: "Share to group" });
    await expect(share).toHaveFocus();
    await expect(share).toHaveAttribute("aria-disabled", "true");
    await userEvent.keyboard("{Enter}");
    await expect(menu).toBeInTheDocument();
    await expect(share).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      m.getByRole("menuitemcheckbox", { name: "Nutrition facts" }),
    ).toHaveFocus();

    await userEvent.keyboard("{End}");
    const sub = m.getByRole("menuitem", { name: "Text size" });
    await expect(sub).toHaveFocus();
    await expect(sub).toHaveAttribute("aria-haspopup", "menu");
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(body.getAllByRole("menu")).toHaveLength(2));
    await waitFor(() =>
      expect(body.getByRole("menuitem", { name: "Default" })).toHaveFocus(),
    );
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(body.getAllByRole("menu")).toHaveLength(1));
    await waitFor(() => expect(sub).toHaveFocus());

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

/** An icon-only trigger needs an accessible name. */
export const IconTrigger: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="More actions for Pasta Carbonara"
          />
        }
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", {
      name: "More actions for Pasta Carbonara",
    });
    await userEvent.click(trigger);
    await within(document.body).findByRole("menu");
  },
};

/** Selecting an item runs its handler and closes the menu. */
function SortMenu(props: React.ComponentProps<typeof DropdownMenu>) {
  const [sort, setSort] = React.useState("Newest");
  return (
    <div className="flex items-center gap-3">
      <DropdownMenu {...props}>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Sort by
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {["Newest", "Most popular", "Quickest"].map((option) => (
            <DropdownMenuItem key={option} onClick={() => setSort(option)}>
              {option}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-sm">Sorted by: {sort}</p>
    </div>
  );
}

export const SelectItem: Story = {
  render: (args) => <SortMenu {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    const trigger = canvas.getByRole("button", { name: "Sort by" });
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    const menu = await body.findByRole("menu");
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement),
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(body.queryByRole("menu")).toBeNull());
    await expect(canvas.getByText("Sorted by: Most popular")).toBeVisible();
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(
      false,
      expect.anything(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
