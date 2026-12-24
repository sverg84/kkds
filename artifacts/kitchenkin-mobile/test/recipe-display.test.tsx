import * as React from "react";
import { screen, userEvent } from "@testing-library/react-native";
import {
  AllergenList,
  FavoriteButton,
  IngredientList,
  RecipeCard,
  RecipeImage,
  RecipeMetadata,
  RecipeSteps,
} from "../src";
import { renderWithTheme } from "./render";

describe("RecipeCard", () => {
  it("is a link with the title as a heading, and keeps the action separate", async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    const onFavorite = jest.fn();
    await renderWithTheme(
      <RecipeCard
        title="Spaghetti Carbonara"
        description="Guanciale, eggs, pecorino."
        tags={["weeknight"]}
        allergens={["eggs", "dairy"]}
        prepMinutes={10}
        cookMinutes={15}
        onPress={onPress}
        action={
          <FavoriteButton
            recipeTitle="Spaghetti Carbonara"
            onPressedChange={onFavorite}
          />
        }
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Spaghetti Carbonara" }),
    ).toBeOnTheScreen();
    await user.press(
      screen.getByRole("switch", {
        name: "Save Spaghetti Carbonara to favorites",
      }),
    );
    expect(onFavorite).toHaveBeenCalledWith(true);
    expect(onPress).not.toHaveBeenCalled();
    await user.press(screen.getByRole("link"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("renders without a link when there's no onPress", async () => {
    await renderWithTheme(<RecipeCard title="Salad" />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("RecipeMetadata", () => {
  it("formats minutes and names each item", async () => {
    await renderWithTheme(
      <RecipeMetadata prepMinutes={75} cookMinutes={0} servings={4} />,
    );
    expect(screen.getByLabelText("Prep: 1 hr 15 min")).toBeOnTheScreen();
    expect(screen.getByLabelText("Servings: 4")).toBeOnTheScreen();
    expect(screen.queryByText(/Cook/)).toBeNull();
  });

  it("renders nothing without data", async () => {
    await renderWithTheme(<RecipeMetadata />);
    expect(screen.toJSON()).toBeNull();
  });
});

describe("RecipeImage", () => {
  it("shows a named placeholder without a photo", async () => {
    await renderWithTheme(<RecipeImage alt="Carbonara in a bowl" />);
    expect(
      screen.getByRole("img", { name: "Carbonara in a bowl" }),
    ).toBeOnTheScreen();
  });
});

describe("AllergenList", () => {
  it("reads the allergens as one list", async () => {
    await renderWithTheme(<AllergenList allergens={["tree_nuts", "dairy"]} />);
    expect(screen.getByRole("heading", { name: "Contains" })).toBeOnTheScreen();
    expect(
      screen.getByRole("list", { name: "Contains: Tree nuts, Dairy" }),
    ).toBeOnTheScreen();
  });

  it("renders nothing when empty without emptyText", async () => {
    await renderWithTheme(<AllergenList allergens={[]} />);
    expect(screen.toJSON()).toBeNull();
  });
});

describe("IngredientList", () => {
  const ingredients = [
    { name: "flour", quantity: "1 1/2", unit: "cup" },
    {
      name: "salt",
      quantity: "",
      unit: null,
      note: "to taste",
      optional: true,
    },
    { name: "butter", quantity: "2", unit: "tbsp", section: "For the sauce" },
  ];

  it("scales amounts and groups sections under headings", async () => {
    await renderWithTheme(
      <IngredientList
        title="Ingredients"
        ingredients={ingredients}
        scale={2}
      />,
    );
    expect(screen.getByLabelText("3 cup flour")).toBeOnTheScreen();
    expect(
      screen.getByLabelText("salt, to taste (optional)"),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("heading", { name: "For the sauce" }),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText("4 tbsp butter")).toBeOnTheScreen();
  });

  it("lets cooks tick ingredients off", async () => {
    const user = userEvent.setup();
    await renderWithTheme(
      <IngredientList ingredients={ingredients} checkable />,
    );
    const flour = screen.getByRole("checkbox", { name: "1 1/2 cup flour" });
    await user.press(flour);
    expect(flour).toBeChecked();
  });
});

describe("RecipeSteps", () => {
  it("numbers each step for screen readers", async () => {
    await renderWithTheme(
      <RecipeSteps
        title="Instructions"
        steps={["Boil water.", "Cook pasta."]}
      />,
    );
    expect(screen.getByLabelText("Step 2: Cook pasta.")).toBeOnTheScreen();
  });
});
