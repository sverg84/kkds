import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, userEvent, within } from "storybook/test";
import { Checkbox, Input, Switch, Tabs, TextField, Textarea } from "../../src";

const meta = {
  title: "Primitives/Form controls",
  component: TextField,
  args: { label: "Title", placeholder: "Pasta carbonara" },
  parameters: {
    docs: {
      description: {
        component:
          "Input, Textarea, TextField (label, description and error wired for screen readers), Checkbox, Switch and Tabs.",
      },
    },
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { description: "What's the dish called?" },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("Title");
    await userEvent.type(input, "Carbonara");
    await expect(input).toHaveValue("Carbonara");
  },
};

export const WithError: Story = {
  args: { error: "Enter a title.", value: "" },
};

export const Optional: Story = {
  args: { label: "Description", optional: true, multiline: true },
};

export const BareInputs: Story = {
  render: () => (
    <View style={{ gap: 12, maxWidth: 360 }}>
      <Input aria-label="Amount" placeholder="Amount" />
      <Input aria-label="Disabled" placeholder="Disabled" editable={false} />
      <Textarea aria-label="Notes" placeholder="Notes" />
    </View>
  ),
};

function CheckboxDemo() {
  const [checked, setChecked] = React.useState(false);
  return (
    <Checkbox
      label="Optional ingredient"
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
}

export const CheckboxStory: Story = {
  name: "Checkbox",
  render: () => <CheckboxDemo />,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox", {
      name: "Optional ingredient",
    });
    await userEvent.click(box);
    await expect(box).toHaveAttribute("aria-checked", "true");
  },
};

function SwitchDemo() {
  const [value, setValue] = React.useState(true);
  return (
    <Switch
      label="Dark mode"
      description="Follows your device unless you change it."
      value={value}
      onValueChange={setValue}
    />
  );
}

export const SwitchStory: Story = {
  name: "Switch",
  render: () => <SwitchDemo />,
};

function TabsDemo() {
  const [value, setValue] = React.useState<"mine" | "favorites">("mine");
  return (
    <Tabs
      aria-label="Profile sections"
      value={value}
      onValueChange={setValue}
      options={[
        { value: "mine", label: "My recipes" },
        { value: "favorites", label: "Favorites" },
      ]}
    />
  );
}

export const TabsStory: Story = {
  name: "Tabs",
  render: () => <TabsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: "Favorites" }));
    await expect(
      canvas.getByRole("tab", { name: "Favorites" }),
    ).toHaveAttribute("aria-selected", "true");
  },
};
