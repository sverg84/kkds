import * as React from "react";
import { screen, userEvent } from "@testing-library/react-native";
import {
  ImagePickerField,
  IngredientEditor,
  StepEditor,
  type IngredientEditorEntry,
  type StepEditorItem,
} from "../src";
import { announcements, renderWithTheme } from "./render";

function Ingredients({ initial }: { initial: IngredientEditorEntry[] }) {
  const [items, setItems] = React.useState(initial);
  return (
    <IngredientEditor<IngredientEditorEntry>
      ingredients={items}
      onIngredientsChange={setItems}
      sections
      withNote
      withOptional
      reorderable
    />
  );
}

describe("IngredientEditor", () => {
  it("adds, labels and removes rows with announcements", async () => {
    const user = userEvent.setup();
    await renderWithTheme(
      <Ingredients initial={[{ name: "flour", amount: "2", unit: "cup" }]} />,
    );
    expect(screen.getByLabelText("Amount, ingredient 1")).toHaveDisplayValue(
      "2",
    );
    expect(
      screen.getByRole("button", { name: "Remove ingredient 1: flour" }),
    ).toBeDisabled();

    await user.press(screen.getByRole("button", { name: "Add ingredient" }));
    expect(screen.getByLabelText("Name, ingredient 2")).toBeOnTheScreen();
    expect(announcements()).toContain("Ingredient 2 added");

    await user.press(screen.getByRole("button", { name: "Add section" }));
    expect(screen.getByLabelText("Title, section 1")).toBeOnTheScreen();

    await user.press(
      screen.getByRole("button", { name: "Remove ingredient 2" }),
    );
    expect(announcements()).toContain("Ingredient 2 removed. 1 ingredient.");
  });

  it("moves rows and says where they landed", async () => {
    const user = userEvent.setup();
    await renderWithTheme(
      <Ingredients
        initial={[
          { name: "salt", amount: "1" },
          { kind: "section", title: "Sauce" },
          { name: "butter", amount: "2" },
        ]}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Move ingredient 1 up: salt" }),
    ).toBeDisabled();
    await user.press(
      screen.getByRole("button", { name: "Move ingredient 1 down: salt" }),
    );
    expect(announcements()).toContain(
      "Moved salt down to ingredient 1, in Sauce.",
    );
  });

  it("writes amounts to the list's quantity field", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    await renderWithTheme(
      <IngredientEditor
        ingredients={[{ name: "egg", amount: "" }]}
        onIngredientsChange={onChange}
      />,
    );
    await user.type(screen.getByLabelText("Amount, ingredient 1"), "3");
    expect(onChange).toHaveBeenLastCalledWith([{ name: "egg", amount: "3" }]);
  });

  it("marks invalid fields and reads their message", async () => {
    await renderWithTheme(
      <IngredientEditor
        ingredients={[{ name: "", amount: "1" }]}
        onIngredientsChange={() => undefined}
        getRowErrors={() => ({ name: "Enter an ingredient." })}
      />,
    );
    expect(
      screen.getByLabelText("Name, ingredient 1").props.accessibilityHint,
    ).toBe("Enter an ingredient.");
    expect(screen.getByText("Enter an ingredient.")).toBeOnTheScreen();
  });
});

describe("StepEditor", () => {
  it("numbers steps and removes them", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [steps, setSteps] = React.useState<StepEditorItem[]>([
        { instruction: "Boil water" },
        { instruction: "Add pasta" },
      ]);
      return <StepEditor steps={steps} onStepsChange={setSteps} />;
    }
    await renderWithTheme(<Harness />);
    expect(screen.getByLabelText("Step 2")).toHaveDisplayValue("Add pasta");
    await user.press(
      screen.getByRole("button", { name: "Remove step 1: Boil water" }),
    );
    expect(screen.getByLabelText("Step 1")).toHaveDisplayValue("Add pasta");
    expect(
      screen.getByRole("button", { name: "Remove step 1: Add pasta" }),
    ).toBeDisabled();
  });
});

describe("ImagePickerField", () => {
  it("offers library and camera, then replace and remove", async () => {
    const user = userEvent.setup();
    const onPick = jest.fn();
    const onRemove = jest.fn();
    const view = await renderWithTheme(
      <ImagePickerField
        onPickFromLibrary={onPick}
        onTakePhoto={jest.fn()}
        onRemove={onRemove}
      />,
    );
    await user.press(
      screen.getByRole("button", { name: "Choose photo from library" }),
    );
    expect(onPick).toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Take photo" }),
    ).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Remove photo" })).toBeNull();

    await view.rerender(
      <ImagePickerField
        imageUri="file:///dish.jpg"
        onPickFromLibrary={onPick}
        onRemove={onRemove}
      />,
    );
    await user.press(screen.getByRole("button", { name: "Remove photo" }));
    expect(onRemove).toHaveBeenCalled();
  });
});
