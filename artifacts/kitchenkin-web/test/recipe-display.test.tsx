import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  AllergenBadge,
  AllergenList,
  DietaryBadge,
  IngredientList,
  RecipeAuthor,
  RecipeCard,
  RecipeCardSkeleton,
  RecipeImage,
  RecipeMetadata,
  RecipeSteps,
  allergenLabel,
  categoryLabel,
  formatDuration,
  formatQuantity,
  groupIngredients,
  isDietaryTag,
  parseQuantityRange,
  scaleQuantity,
  toIsoDuration,
} from "../src";
import { expectNoAxeViolations } from "./axe";

describe("RecipeCard", () => {
  const recipe = {
    title: "Pasta Carbonara",
    description: "A classic Roman pasta.",
    imageUrl: "https://example.com/carbonara.jpg",
    tags: ["Italian", "VEGETARIAN"],
    allergens: ["Dairy", "Eggs"],
    prepTime: "10 min",
    cookTime: "20 min",
  };

  it("passes axe and exposes one link named by the title", async () => {
    const { container } = render(
      <RecipeCard {...recipe} id="carbonara" href="/recipes/carbonara" />,
    );
    const link = screen.getByRole("link", { name: "Pasta Carbonara" });
    expect(link).toHaveAttribute("href", "/recipes/carbonara");
    expect(link).not.toHaveAttribute("aria-label");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    await expectNoAxeViolations(container);
  });

  it("names the link with hidden text when there is no id", () => {
    render(<RecipeCard {...recipe} href="/r" />);
    expect(
      screen.getByRole("link", { name: "View recipe: Pasta Carbonara" }),
    ).toBeInTheDocument();
  });

  it("treats the photo as decorative and honours headingLevel", () => {
    const { container } = render(<RecipeCard {...recipe} headingLevel={2} />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
    expect(
      screen.getByRole("heading", { level: 2, name: "Pasta Carbonara" }),
    ).toBeInTheDocument();
  });

  it("routes dietary tags to DietaryBadge and lists allergens under Contains", () => {
    const { container } = render(<RecipeCard {...recipe} />);
    expect(
      container.querySelector("[data-slot=dietary-badge]"),
    ).toHaveTextContent("Vegetarian");
    const contains = screen.getByRole("list", { name: "Contains" });
    expect(
      within(contains)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Dairy", "Eggs"]);
  });
});

describe("RecipeCardSkeleton", () => {
  it("is a status region with hidden placeholder shapes", async () => {
    const { container } = render(<RecipeCardSkeleton count={3} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading recipes");
    expect(
      container.querySelector("[aria-hidden=true] [data-slot=card]"),
    ).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});

describe("RecipeImage", () => {
  it("renders an inline placeholder named 'No photo' without fetching", async () => {
    const { container } = render(<RecipeImage alt="Lava cake" />);
    expect(
      screen.getByRole("img", { name: "No photo: Lava cake" }),
    ).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("hides a decorative placeholder entirely", () => {
    render(<RecipeImage alt="" />);
    expect(screen.queryByRole("img")).toBeNull();
  });
});

describe("RecipeMetadata", () => {
  it("is a description list pairing labels with values", async () => {
    const { container } = render(
      <RecipeMetadata
        prepTime="10 min"
        cookTime="1 hr"
        cookDateTime="PT1H"
        servings={0}
      />,
    );
    const terms = [...container.querySelectorAll("dt")].map((dt) =>
      dt.textContent?.trim(),
    );
    expect(terms).toEqual(["Prep:", "Cook:", "Servings"]);
    expect(container.querySelector("time")).toHaveAttribute("datetime", "PT1H");
    expect(screen.getByText("0 servings")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("formats minutes, hides a zero time, and shows the yield", async () => {
    const { container } = render(
      <RecipeMetadata
        prepTime="ignored"
        prepMinutes={75}
        cookMinutes={0}
        servings={4}
        yieldLabel=" 24 cookies "
      />,
    );
    const terms = [...container.querySelectorAll("dt")].map((dt) =>
      dt.textContent?.trim(),
    );
    expect(terms).toEqual(["Prep:", "Servings", "Makes"]);
    const time = container.querySelector("time");
    expect(time).toHaveTextContent("1 hr 15 min");
    expect(time).toHaveAttribute("datetime", "PT1H15M");
    expect(screen.getByText("24 cookies")).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});

describe("Allergen and dietary badges", () => {
  it("normalise KitchenKin values and keep the icon decorative", () => {
    const { container } = render(
      <>
        <AllergenBadge tag="TreeNuts" />
        <DietaryBadge tag="GlutenFree" />
      </>,
    );
    expect(screen.getByText("Tree nuts")).toBeInTheDocument();
    expect(screen.getByText("Gluten free")).toBeInTheDocument();
    container
      .querySelectorAll("svg")
      .forEach((svg) => expect(svg).toHaveAttribute("aria-hidden", "true"));
  });

  it("AllergenList is a labelled section that dedupes tags", async () => {
    const { container } = render(
      <AllergenList allergens={["Dairy", "DAIRY", "Eggs"]} headingLevel={2} />,
    );
    const region = screen.getByRole("region", { name: "Contains" });
    expect(within(region).getAllByRole("listitem")).toHaveLength(2);
    expect(
      screen.getByRole("heading", { level: 2, name: "Contains" }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("AllergenList renders emptyText or nothing", () => {
    const { container, rerender } = render(<AllergenList allergens={[]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<AllergenList allergens={[]} emptyText="No major allergens" />);
    expect(screen.getByText("No major allergens")).toBeInTheDocument();
  });
});

describe("RecipeAuthor", () => {
  it("falls back for a missing name and hides the avatar", () => {
    const { container } = render(<RecipeAuthor name={null} />);
    expect(screen.getByText("Unknown cook")).toBeInTheDocument();
    expect(container.querySelector("[data-slot=avatar]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("as a link, is named by the author without the initials", async () => {
    const { container } = render(
      <RecipeAuthor
        name="Maria Santos"
        subtitle="View profile"
        href="/u/maria"
      />,
    );
    expect(screen.getByRole("link")).toHaveAccessibleName(
      "Maria Santos View profile",
    );
    await expectNoAxeViolations(container);
  });
});

describe("IngredientList", () => {
  const ingredients = [
    { id: "1", amount: "1/2", unit: "cup", name: "Pecorino" },
    { id: "2", quantity: "150", unit: "g", name: "guanciale" },
    { id: "3", quantity: "a pinch", name: "salt" },
  ];

  it("scales quantities into cook-friendly amounts", () => {
    render(<IngredientList ingredients={ingredients} scale={1.25} />);
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual([
      "5/8 cup Pecorino",
      "188 g guanciale",
      "a pinch salt",
    ]);
  });

  it("groups rows by section under headings one level down, and marks optional rows", async () => {
    const { container } = render(
      <IngredientList
        title="Ingredients"
        headingLevel={2}
        scale={2}
        ingredients={[
          { id: "a", amount: "1", unit: "tbsp", name: "oil" },
          {
            id: "b",
            amount: "500",
            unit: "g",
            name: "flour",
            section: "For the dough",
          },
          {
            id: "c",
            amount: "2-3",
            name: "garlic cloves",
            note: "grated",
            section: "For the sauce",
          },
          {
            id: "d",
            name: "basil",
            note: "to finish",
            optional: true,
            section: "For the sauce",
          },
        ]}
      />,
    );
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["For the dough", "For the sauce"]);
    const sauce = screen.getByRole("region", { name: "For the sauce" });
    expect(
      within(sauce)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["4-6 garlic cloves, grated", "basil, to finish (optional)"]);
    // The ungrouped row is its own list, before the sections, with no heading.
    expect(screen.getAllByRole("list")).toHaveLength(3);
    expect(screen.getAllByRole("list")[0]).toHaveTextContent("2 tbsp oil");
    await expectNoAxeViolations(container);
  });

  it("checkable rows are checkboxes named by the ingredient", async () => {
    const { container } = render(
      <IngredientList
        ingredients={ingredients}
        title="Ingredients"
        checkable
      />,
    );
    expect(
      screen.getByRole("region", { name: "Ingredients" }),
    ).toBeInTheDocument();
    const box = screen.getByRole("checkbox", { name: "1/2 cup Pecorino" });
    await userEvent.click(box);
    expect(box).toBeChecked();
    await expectNoAxeViolations(container);
  });
});

describe("RecipeSteps", () => {
  it("is an ordered list with decorative numbers and accepts strings", async () => {
    const { container } = render(
      <RecipeSteps
        title="Instructions"
        steps={[
          "Boil water.",
          { step: 2, instruction: "Cook pasta.", tip: "Salt the water." },
        ]}
      />,
    );
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByRole("complementary")).toBeNull();
    container
      .querySelectorAll("li > span:first-child")
      .forEach((badge) => expect(badge).toHaveAttribute("aria-hidden", "true"));
    await expectNoAxeViolations(container);
  });
});

describe("domain helpers", () => {
  it("label and classify tags in any casing", () => {
    expect(allergenLabel("TreeNuts")).toBe("Tree nuts");
    expect(allergenLabel("GLUTEN_FREE")).toBe("Gluten free");
    expect(categoryLabel("OnePot")).toBe("One Pot");
    expect(isDietaryTag("vegan")).toBe(true);
    expect(isDietaryTag("Dairy")).toBe(false);
  });

  it("scale and format quantities", () => {
    expect(scaleQuantity("1/2", 3)).toBe("1 1/2");
    expect(scaleQuantity("2 1/2", 2)).toBe("5");
    expect(scaleQuantity("a pinch", 2)).toBe("a pinch");
    expect(formatQuantity(0.625)).toBe("5/8");
    expect(formatQuantity(187.5)).toBe("188");
  });

  it("parse and scale ranges", () => {
    expect(parseQuantityRange("2-3")).toEqual({ min: 2, max: 3 });
    expect(parseQuantityRange("1/2 to 1")).toEqual({ min: 0.5, max: 1 });
    expect(parseQuantityRange("2\u20133")).toEqual({ min: 2, max: 3 });
    expect(parseQuantityRange("4")).toEqual({ min: 4, max: 4 });
    expect(parseQuantityRange("3-2")).toBeNull();
    expect(parseQuantityRange("a few")).toBeNull();
    expect(scaleQuantity("2-3", 2)).toBe("4-6");
    expect(scaleQuantity("1/2 to 1", 1.5)).toBe("3/4-1 1/2");
    expect(scaleQuantity("2-3", 1)).toBe("2-3");
  });

  it("group ingredients by consecutive section", () => {
    const groups = groupIngredients([
      { name: "a" },
      { name: "b", section: "Sauce" },
      { name: "c", section: " Sauce " },
      { name: "d", section: "Dough" },
      { name: "e", section: "Sauce" },
      { name: "f", section: "" },
    ]);
    expect(
      groups.map((g) => [g.section, g.ingredients.map((i) => i.name)]),
    ).toEqual([
      [null, ["a"]],
      ["Sauce", ["b", "c"]],
      ["Dough", ["d"]],
      ["Sauce", ["e"]],
      [null, ["f"]],
    ]);
    expect(groupIngredients([])).toEqual([]);
  });

  it("format durations for display and for <time>", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(60)).toBe("1 hr");
    expect(formatDuration(75)).toBe("1 hr 15 min");
    expect(formatDuration(0)).toBe("0 min");
    expect(formatDuration(-1)).toBe("");
    expect(toIsoDuration(75)).toBe("PT1H15M");
    expect(toIsoDuration(120)).toBe("PT2H");
    expect(toIsoDuration(0)).toBe("PT0M");
    expect(toIsoDuration(Number.NaN)).toBeUndefined();
  });
});
