import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { AlertDialog, Avatar, Button, Dialog, Select, Text } from "../../src";
import { IMAGES } from "../fixtures";

const meta = {
  title: "Primitives/Overlays",
  component: Dialog,
  args: { open: false, onOpenChange: () => undefined, title: "Dialog" },
  parameters: {
    docs: {
      description: { component: "Dialog, AlertDialog, Select and Avatar." },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

function DialogDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Share recipe</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Share recipe"
        description="Anyone with the link can view it."
        footer={<Button onPress={() => setOpen(false)}>Done</Button>}
      >
        <Text size="sm">kitchenkin.app/r/carbonara</Text>
      </Dialog>
    </>
  );
}

export const DialogStory: Story = {
  name: "Dialog",
  render: () => <DialogDemo />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Share recipe" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Share recipe" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Done" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  },
};

function AlertDialogDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="destructive" onPress={() => setOpen(true)}>
        Delete recipe
      </Button>
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this recipe?"
        description="This can't be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => setOpen(false)}
      />
    </>
  );
}

export const AlertDialogStory: Story = {
  name: "AlertDialog",
  render: () => <AlertDialogDemo />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Delete recipe" }),
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Delete this recipe?",
    });
    await expect(
      within(dialog).getByRole("button", { name: "Cancel" }),
    ).toBeInTheDocument();
  },
};

function SelectDemo() {
  const [value, setValue] = React.useState<"light" | "dark" | "system">(
    "system",
  );
  return (
    <View style={{ maxWidth: 320 }}>
      <Select
        label="Theme"
        value={value}
        onValueChange={setValue}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
          { value: "system", label: "Match device" },
        ]}
      />
    </View>
  );
}

export const SelectStory: Story = {
  name: "Select",
  render: () => <SelectDemo />,
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "Theme: Match device",
      }),
    );
    await userEvent.click(await screen.findByRole("radio", { name: "Dark" }));
    await expect(
      within(canvasElement).getByRole("button", { name: "Theme: Dark" }),
    ).toBeInTheDocument();
  },
};

export const Avatars: Story = {
  render: () => (
    <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
      <Avatar name="Maria Rossi" imageUrl={IMAGES.portrait} />
      <Avatar name="Maria Rossi" />
      <Avatar name="Ade" size={28} />
    </View>
  ),
};
