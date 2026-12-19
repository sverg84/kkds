import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  Input,
  RepeatableFieldList,
  type RepeatableFieldListProps,
  type RepeatableFieldRowErrors,
} from "../../src";

interface Equipment {
  name: string;
}

interface ListArgs extends Pick<
  RepeatableFieldListProps<Equipment>,
  | "legend"
  | "description"
  | "itemNoun"
  | "itemNounPlural"
  | "addLabel"
  | "minItems"
  | "maxItems"
  | "reorderable"
> {
  initialItems: Equipment[];
  onItemsChange: (items: Equipment[]) => void;
  getRowErrors?: (
    item: Equipment,
    index: number,
  ) => RepeatableFieldRowErrors | undefined;
}

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

/** Owns `items`; the list owns labels, focus, and announcements. */
function EquipmentList({ initialItems, onItemsChange, ...props }: ListArgs) {
  const [items, setItems] = React.useState<Equipment[]>(initialItems);
  return (
    <div className="max-w-md">
      <RepeatableFieldList<Equipment>
        {...props}
        items={items}
        onItemsChange={(next) => {
          setItems(next);
          onItemsChange(next);
        }}
        createItem={() => ({ name: "" })}
        describeItem={(item) => item.name}
        renderItem={(item, row) => (
          <Input
            aria-label={`Name, ${props.itemNoun ?? "item"} ${row.position}`}
            {...row.errorProps("name")}
            value={item.name}
            onChange={(e) => row.update({ name: e.target.value })}
          />
        )}
      />
    </div>
  );
}

const meta = {
  title: "KitchenKin/RepeatableFieldList",
  // The docs props table comes from the real component; the canvas renders
  // EquipmentList, whose args are listed in ListArgs.
  component: RepeatableFieldList as unknown as React.ComponentType<ListArgs>,
  args: {
    legend: "Equipment",
    itemNoun: "tool",
    minItems: 0,
    maxItems: 6,
    initialItems: [
      { name: "Large pot" },
      { name: "Frying pan" },
      { name: "Whisk" },
    ],
    onItemsChange: fn(),
  },
  argTypes: {
    legend: { control: "text" },
    description: { control: "text" },
    itemNoun: { control: "text" },
    itemNounPlural: { control: "text" },
    addLabel: { control: "text" },
    minItems: { control: "number" },
    maxItems: { control: "number" },
    initialItems: { control: "object" },
  },
  render: (args) => <EquipmentList {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          "A fieldset of add/remove rows: the base of `IngredientEditor` and `StepEditor`. Controlled: you own `items`; the list owns layout, labels, focus, error display, and announcements. Add focuses the new row's first field; Remove focuses the row that took its place, the previous row, or the Add button.",
      },
    },
  },
} satisfies Meta<ListArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Empty: Story = {
  args: {
    initialItems: [],
    description: "Anything beyond a knife and a board.",
  },
};

export const WithRowErrors: Story = {
  args: {
    initialItems: [{ name: "Large pot" }, { name: "" }],
    getRowErrors: (item) => ({
      name: item.name.trim() ? undefined : "Name this tool.",
    }),
  },
  play: async ({ canvas }) => {
    const second = canvas.getByRole("textbox", { name: "Name, tool 2" });
    await expect(second).toHaveAttribute("aria-invalid", "true");
    await expect(second).toHaveAccessibleDescription("Name this tool.");
  },
};

export const AtMaximum: Story = {
  args: {
    maxItems: 3,
    description: "Up to three tools.",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Add tool" }),
    ).toBeDisabled();
  },
};

export const AtMinimum: Story = {
  args: { initialItems: [{ name: "Large pot" }], minItems: 1 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Remove tool 1: Large pot" }),
    ).toBeDisabled();
  },
};

export const AddFocusesNewRow: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("group", { name: "Equipment" }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3);

    await userEvent.click(canvas.getByRole("button", { name: "Add tool" }));
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Name, tool 4" }),
      ).toHaveFocus(),
    );
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4);
    await expect(args.onItemsChange).toHaveBeenLastCalledWith([
      { name: "Large pot" },
      { name: "Frying pan" },
      { name: "Whisk" },
      { name: "" },
    ]);
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Tool 4 added"),
    );
  },
};

export const RemoveMovesFocus: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Removing a middle row focuses the row that took its place.
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove tool 2: Frying pan" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Name, tool 2" }),
      ).toHaveFocus(),
    );
    await expect(
      canvas.getByRole("textbox", { name: "Name, tool 2" }),
    ).toHaveValue("Whisk");
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Tool 2 removed. 2 tools."),
    );

    // Removing the last row focuses the previous row.
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove tool 2: Whisk" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Name, tool 1" }),
      ).toHaveFocus(),
    );
    await waitFor(() => expect(liveText(canvasElement)).toContain("1 tool."));

    // Removing the only row focuses the Add button.
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove tool 1: Large pot" }),
    );
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Add tool" })).toHaveFocus(),
    );
    await expect(canvas.queryAllByRole("listitem")).toHaveLength(0);
  },
};

/** `reorderable`: Move buttons named like Remove, disabled (but focusable) at the ends. */
export const Reorderable: Story = {
  args: { reorderable: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Move tool 3 down: Whisk" }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: "Move tool 3 up: Whisk" }),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Move tool 2 up: Whisk" }),
      ).toHaveFocus(),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Moved Whisk up to tool 2."),
    );
    await expect(args.onItemsChange).toHaveBeenLastCalledWith([
      { name: "Large pot" },
      { name: "Whisk" },
      { name: "Frying pan" },
    ]);
  },
};
