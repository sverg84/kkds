import * as React from "react";
import { act, screen, userEvent } from "@testing-library/react-native";
import {
  FavoriteButton,
  LoadMore,
  RecipeSearchBar,
  ServingsStepper,
  TagPicker,
} from "../src";
import { announcements, renderWithTheme } from "./render";

describe("FavoriteButton", () => {
  it("toggles optimistically and announces the change", async () => {
    const user = userEvent.setup();
    await renderWithTheme(<FavoriteButton recipeTitle="Curry" />);
    const toggle = screen.getByRole("switch", {
      name: "Save Curry to favorites",
    });
    await user.press(toggle);
    expect(toggle).toBeChecked();
    expect(announcements()).toContain("Saved to favorites");
  });

  it("reverts and announces when the save fails", async () => {
    const user = userEvent.setup();
    let reject: (error: Error) => void = () => undefined;
    const onPressedChange = () => new Promise<void>((_, r) => (reject = r));
    await renderWithTheme(
      <FavoriteButton recipeTitle="Curry" onPressedChange={onPressedChange} />,
    );
    const toggle = screen.getByRole("switch", {
      name: "Save Curry to favorites",
    });
    await user.press(toggle);
    expect(toggle).toBeChecked();
    await act(async () => reject(new Error("offline")));
    expect(toggle).not.toBeChecked();
    expect(announcements()).toContain("Couldn't update favorites. Try again.");
  });
});

describe("ServingsStepper", () => {
  it("steps within bounds and announces presses", async () => {
    const user = userEvent.setup();
    const onValueChange = jest.fn();
    await renderWithTheme(
      <ServingsStepper
        defaultValue={2}
        max={3}
        onValueChange={onValueChange}
      />,
    );
    const increase = screen.getByRole("button", { name: "Increase servings" });
    await user.press(increase);
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(increase).toBeDisabled();
    expect(announcements()).toEqual(["3 servings"]);
    expect(
      screen.getByRole("adjustable", { name: "Servings" }),
    ).toHaveAccessibilityValue({ now: 3 });
  });
});

describe("TagPicker", () => {
  it("toggles chips as checkboxes", async () => {
    const user = userEvent.setup();
    const onValueChange = jest.fn();
    await renderWithTheme(
      <TagPicker
        legend="Tags"
        options={[
          { value: "vegan", label: "Vegan" },
          { value: "quick", label: "Quick" },
        ]}
        defaultValue={["vegan"]}
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Vegan" })).toBeChecked();
    await user.press(screen.getByRole("checkbox", { name: "Quick" }));
    expect(onValueChange).toHaveBeenCalledWith(["vegan", "quick"]);
  });
});

describe("LoadMore", () => {
  it("loads more, then shows the end message", async () => {
    const user = userEvent.setup();
    const onLoadMore = jest.fn();
    const view = await renderWithTheme(
      <LoadMore hasMore onLoadMore={onLoadMore} />,
    );
    await user.press(screen.getByRole("button", { name: "Load more recipes" }));
    expect(onLoadMore).toHaveBeenCalled();
    await view.rerender(
      <LoadMore
        hasMore={false}
        onLoadMore={onLoadMore}
        endMessage="That's every recipe."
      />,
    );
    expect(screen.getByText("That's every recipe.")).toBeOnTheScreen();
  });
});

describe("RecipeSearchBar", () => {
  it("clears and submits", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    function Harness() {
      const [value, setValue] = React.useState("");
      return (
        <RecipeSearchBar
          value={value}
          onValueChange={setValue}
          onSubmit={onSubmit}
        />
      );
    }
    await renderWithTheme(<Harness />);
    const input = screen.getByLabelText("Search recipes");
    await user.type(input, "pasta", { submitEditing: true });
    expect(onSubmit).toHaveBeenCalledWith("pasta");
    await user.press(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveDisplayValue("");
  });
});
