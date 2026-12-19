import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  Label,
  useComboboxAnchor,
} from "../../src";
import { CUISINES } from "../fixtures";
import { knownA11yIssue } from "../known-a11y-issues";

const DIETARY = [
  "Vegetarian",
  "Vegan",
  "Gluten-free",
  "Dairy-free",
  "Nut-free",
  "Halal",
  "Kosher",
];

const meta = {
  title: "Primitives/Combobox",
  component: Combobox,
  args: {
    items: CUISINES,
    onValueChange: fn(),
  },
  argTypes: {
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    required: { control: "boolean" },
    autoHighlight: { control: "boolean" },
  },
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label htmlFor="story-combobox">Cuisine</Label>
      <Combobox {...args}>
        <ComboboxInput id="story-combobox" placeholder="Choose a cuisine" />
        <ComboboxContent>
          <ComboboxEmpty>No cuisines match.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Searchable option picker (Base UI Combobox): type to filter a known list, then pick with the Arrow keys and Enter. Use `Select` for short closed lists and `RecipeSearchBar` for free-text search. `showClear` adds a clear button; `multiple` with the chips parts selects several values. Label the input with `Label htmlFor` + `id` on `ComboboxInput`.",
      },
    },
  },
} satisfies Meta<typeof Combobox<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

const body = within(document.body);

export const Playground: Story = {};

export const FilterAndSelect: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("combobox", { name: "Cuisine" });
    await userEvent.click(input);
    await userEvent.keyboard("kor");

    // Typing filters the list down to matching options.
    const listbox = await body.findByRole("listbox");
    await waitFor(() =>
      expect(
        within(listbox)
          .getAllByRole("option")
          .map((o) => o.textContent),
      ).toEqual(["Korean"]),
    );

    // ArrowDown highlights the match; Enter selects it and closes the list.
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() =>
      expect(input).toHaveAttribute(
        "aria-activedescendant",
        within(listbox).getByRole("option", { name: "Korean" }).id,
      ),
    );
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(input).toHaveAttribute("aria-expanded", "false"),
    );
    await expect(input).toHaveValue("Korean");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      "Korean",
      expect.anything(),
    );
  },
};

export const FilterMatchesSubstring: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Cuisine" });
    await userEvent.click(input);
    await userEvent.keyboard("an");
    const listbox = await body.findByRole("listbox");
    await waitFor(() => {
      const names = within(listbox)
        .getAllByRole("option")
        .map((o) => o.textContent);
      // Every remaining option contains the query, case-insensitively.
      expect(names.length).toBeGreaterThan(1);
      expect(names.length).toBeLessThan(CUISINES.length);
      for (const name of names) expect(name?.toLowerCase()).toContain("an");
    });
    // Escape closes the list.
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(input).toHaveAttribute("aria-expanded", "false"),
    );
  },
};

export const OpensFromKeyboard: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Cuisine" });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const listbox = await body.findByRole("listbox");
    await expect(within(listbox).getAllByRole("option")).toHaveLength(
      CUISINES.length,
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(() =>
      expect(input).toHaveAttribute("aria-expanded", "false"),
    );
    await expect(input).toHaveFocus();
  },
};

export const EmptyResults: Story = {
  parameters: knownA11yIssue("combobox-hidden-focusable-trigger"),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Cuisine" }));
    await userEvent.keyboard("zzz");
    await expect(await body.findByText("No cuisines match.")).toBeVisible();
    await expect(body.queryAllByRole("option")).toHaveLength(0);
  },
};

export const DefaultValue: Story = {
  args: { defaultValue: "Italian" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox", { name: "Cuisine" })).toHaveValue(
      "Italian",
    );
  },
};

export const Clearable: Story = {
  args: { defaultValue: "Italian" },
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label htmlFor="story-combobox-clear">Cuisine</Label>
      <Combobox {...args}>
        <ComboboxInput
          id="story-combobox-clear"
          placeholder="Choose a cuisine"
          showClear
        />
        <ComboboxContent>
          <ComboboxEmpty>No cuisines match.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole("combobox", { name: "Cuisine" });
    await expect(input).toHaveValue("Italian");
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear selection" }),
    );
    await waitFor(() => expect(input).toHaveValue(""));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(
      null,
      expect.anything(),
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "Thai" },
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label htmlFor="story-combobox-disabled">Cuisine</Label>
      <Combobox {...args}>
        <ComboboxInput
          id="story-combobox-disabled"
          placeholder="Choose a cuisine"
          disabled
        />
        <ComboboxContent>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("combobox", { name: "Cuisine" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Open options" }),
    ).toBeDisabled();
  },
};

export const Invalid: Story = {
  render: (args) => (
    <div className="flex max-w-xs flex-col gap-2">
      <Label htmlFor="story-combobox-invalid">Cuisine</Label>
      <Combobox {...args}>
        <ComboboxInput
          id="story-combobox-invalid"
          placeholder="Choose a cuisine"
          aria-invalid
          aria-describedby="story-combobox-error"
        />
        <ComboboxContent>
          <ComboboxEmpty>No cuisines match.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <p id="story-combobox-error" className="text-sm text-destructive-text">
        Pick a cuisine from the list.
      </p>
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Cuisine" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "Pick a cuisine from the list.",
    );
  },
};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = React.useState<string | null>(null);
    return (
      <div className="flex max-w-xs flex-col gap-2">
        <Label htmlFor="story-combobox-controlled">Cuisine</Label>
        <Combobox
          {...args}
          value={value}
          onValueChange={(next: string | null, details) => {
            setValue(next);
            args.onValueChange?.(next, details);
          }}
        >
          <ComboboxInput
            id="story-combobox-controlled"
            placeholder="Choose a cuisine"
          />
          <ComboboxContent>
            <ComboboxEmpty>No cuisines match.</ComboboxEmpty>
            <ComboboxList>
              {(item: string) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <p className="text-sm text-muted-foreground" data-testid="status">
          {value ? `Showing ${value} recipes` : "Showing all cuisines"}
        </p>
      </div>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Cuisine" }));
    await userEvent.keyboard("viet");
    await userEvent.click(
      await body.findByRole("option", { name: "Vietnamese" }),
    );
    await waitFor(() =>
      expect(canvas.getByTestId("status")).toHaveTextContent(
        "Showing Vietnamese recipes",
      ),
    );
  },
};

function ChipsCombobox(
  props: React.ComponentProps<typeof Combobox<string, true>>,
) {
  const anchor = useComboboxAnchor();
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="story-combobox-chips">Dietary tags</Label>
      <Combobox {...props}>
        <ComboboxChips ref={anchor}>
          <ComboboxValue>
            {(selected: string[]) =>
              selected.map((item) => (
                <ComboboxChip key={item}>{item}</ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput
            id="story-combobox-chips"
            placeholder="Add dietary tags"
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No tags match.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

export const MultipleChips: Story = {
  render: function Render(args) {
    const [value, setValue] = React.useState<string[]>([
      "Vegetarian",
      "Nut-free",
    ]);
    return (
      <ChipsCombobox
        items={DIETARY}
        multiple
        value={value}
        onValueChange={(next, details) => {
          setValue(next ?? []);
          (args.onValueChange as (...a: unknown[]) => void)?.(next, details);
        }}
      />
    );
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Dietary tags" });
    await expect(canvas.getByText("Vegetarian")).toBeVisible();

    // Type to filter, then pick with the keyboard: a chip appears.
    await userEvent.click(input);
    await userEvent.keyboard("hal");
    await waitFor(() =>
      expect(body.getAllByRole("option").map((o) => o.textContent)).toEqual([
        "Halal",
      ]),
    );
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(canvas.getByText("Halal")).toBeVisible());
    await userEvent.keyboard("{Escape}");

    // Each chip has a keyboard-reachable remove button.
    const removes = canvas.getAllByRole("button", { name: "Remove" });
    await expect(removes).toHaveLength(3);
    await userEvent.click(removes[0]);
    await waitFor(() => expect(canvas.queryByText("Vegetarian")).toBeNull());
  },
};

export const LongOptionList: Story = {
  args: {
    items: [
      ...CUISINES,
      ...CUISINES.map((c) => `${c} street food`),
      ...CUISINES.map((c) => `Modern ${c}`),
    ],
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("combobox", { name: "Cuisine" });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowDown}");
    const listbox = await body.findByRole("listbox");
    await expect(within(listbox).getAllByRole("option").length).toBe(
      CUISINES.length * 3,
    );
    await userEvent.keyboard("{Escape}");
  },
};
