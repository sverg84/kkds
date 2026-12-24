import * as React from "react";
import { screen, userEvent } from "@testing-library/react-native";
import {
  AlertDialog,
  Button,
  Checkbox,
  Select,
  Switch,
  Tabs,
  TextField,
} from "../src";
import { renderWithTheme } from "./render";

describe("Button", () => {
  it("is a named button that calls onPress", async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    await renderWithTheme(<Button onPress={onPress}>Save recipe</Button>);
    await user.press(screen.getByRole("button", { name: "Save recipe" }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("is disabled and busy while loading", async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    await renderWithTheme(
      <Button loading onPress={onPress}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    await user.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("Checkbox", () => {
  it("toggles and reports its state", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [checked, setChecked] = React.useState(false);
      return (
        <Checkbox
          label="Optional"
          checked={checked}
          onCheckedChange={setChecked}
        />
      );
    }
    await renderWithTheme(<Harness />);
    const box = screen.getByRole("checkbox", { name: "Optional" });
    expect(box).not.toBeChecked();
    await user.press(box);
    expect(box).toBeChecked();
  });
});

describe("Switch", () => {
  it("is named by its label", async () => {
    await renderWithTheme(
      <Switch
        label="Dark mode"
        value={false}
        onValueChange={() => undefined}
      />,
    );
    expect(screen.getByRole("switch", { name: "Dark mode" })).not.toBeChecked();
  });
});

describe("Tabs", () => {
  it("marks the selected tab and switches", async () => {
    const user = userEvent.setup();
    const onValueChange = jest.fn();
    await renderWithTheme(
      <Tabs
        aria-label="Profile sections"
        value="mine"
        onValueChange={onValueChange}
        options={[
          { value: "mine", label: "My recipes" },
          { value: "favorites", label: "Favorites" },
        ]}
      />,
    );
    expect(screen.getByRole("tab", { name: "My recipes" })).toBeSelected();
    await user.press(screen.getByRole("tab", { name: "Favorites" }));
    expect(onValueChange).toHaveBeenCalledWith("favorites");
  });
});

describe("TextField", () => {
  it("names the input by its label and reads the error as its hint", async () => {
    await renderWithTheme(
      <TextField
        label="Title"
        description="What's the dish called?"
        error="Enter a title."
        value=""
      />,
    );
    const input = screen.getByLabelText("Title");
    expect(input.props.accessibilityHint).toBe(
      "Enter a title. What's the dish called?",
    );
    expect(screen.getByText("Enter a title.")).toBeOnTheScreen();
  });
});

describe("AlertDialog", () => {
  it("confirms and closes", async () => {
    const user = userEvent.setup();
    const onConfirm = jest.fn();
    const onOpenChange = jest.fn();
    await renderWithTheme(
      <AlertDialog
        open
        onOpenChange={onOpenChange}
        title="Delete recipe?"
        description="This can't be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={onConfirm}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Delete recipe?" }),
    ).toBeOnTheScreen();
    await user.press(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalled();
    await user.press(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("Select", () => {
  it("opens a list of radio options and picks one", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [value, setValue] = React.useState<"light" | "dark" | null>(null);
      return (
        <Select
          label="Theme"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
      );
    }
    await renderWithTheme(<Harness />);
    await user.press(
      screen.getByRole("button", { name: "Theme: none selected" }),
    );
    await user.press(screen.getByRole("radio", { name: "Dark" }));
    expect(
      screen.getByRole("button", { name: "Theme: Dark" }),
    ).toBeOnTheScreen();
  });
});
