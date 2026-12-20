import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";

import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  FavoriteButton,
  LoadMore,
  RecipeCard,
  RecipeSearchBar,
  ToggleGroup,
  ToggleGroupItem,
  formatTagLabel,
  type RecipeSummary,
} from "../../src";
import { IMAGES, LONG_RECIPE, RECIPES } from "../fixtures";

/** Nine recipes: three pages of three. */
const ALL_RECIPES: RecipeSummary[] = [
  ...RECIPES,
  LONG_RECIPE,
  {
    id: "mushroom-risotto",
    title: "Mushroom Risotto",
    description:
      "Silky arborio rice with wild mushrooms, white wine, and aged Parmesan.",
    imageUrl: IMAGES.soup,
    tags: ["ITALIAN", "DINNER", "VEGETARIAN"],
    allergens: ["DAIRY"],
    prepTime: "10 min",
    cookTime: "30 min",
  },
  {
    id: "avocado-toast",
    title: "Avocado Toast",
    description:
      "Creamy avocado on sourdough with chilli flakes and a squeeze of lemon.",
    imageUrl: IMAGES.salad,
    tags: ["BREAKFAST", "VEGAN", "QUICK"],
    allergens: ["WHEAT"],
    prepTime: "5 min",
    cookTime: null,
  },
  {
    id: "tikka-masala",
    title: "Chicken Tikka Masala",
    description:
      "Tender chicken in a rich, spiced tomato-cream sauce. A Friday night favourite.",
    imageUrl: IMAGES.curry,
    tags: ["INDIAN", "DINNER"],
    allergens: ["DAIRY"],
    prepTime: "20 min",
    cookTime: "35 min",
  },
  {
    id: "lemon-tart",
    title: "Lemon Tart",
    description:
      "Crisp pastry and a sharp, silky lemon curd. Make it the day before.",
    imageUrl: IMAGES.cake,
    tags: ["DESSERT", "FRENCH", "BAKING"],
    allergens: ["DAIRY", "EGGS", "WHEAT"],
    prepTime: "40 min",
    cookTime: "35 min",
  },
];

const PAGE_SIZE = 3;
const CATEGORIES = ["ALL", "ITALIAN", "VEGAN", "QUICK", "DESSERT"];

function RecipeDiscoveryPage() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("ALL");
  const [visible, setVisible] = React.useState(PAGE_SIZE * 2);
  const [loading, setLoading] = React.useState(false);
  const [loadStatus, setLoadStatus] = React.useState("");
  const [favorites, setFavorites] = React.useState<Set<string>>(
    () => new Set(["mango-avocado-salad"]),
  );

  const q = query.trim().toLowerCase();
  const filtered = ALL_RECIPES.filter((recipe) => {
    const matchesQuery =
      !q ||
      recipe.title.toLowerCase().includes(q) ||
      (recipe.tags ?? []).some((tag) =>
        formatTagLabel(tag).toLowerCase().includes(q),
      );
    const matchesCategory =
      category === "ALL" || (recipe.tags ?? []).includes(category);
    return matchesQuery && matchesCategory;
  });
  const shown = filtered.slice(0, visible);
  const searchStatus =
    q || category !== "ALL"
      ? `${filtered.length} ${filtered.length === 1 ? "recipe" : "recipes"} found`
      : "";

  const reset = () => {
    setQuery("");
    setCategory("ALL");
  };

  const loadMore = () => {
    if (loading) return;
    setLoading(true);
    setTimeout(() => {
      const next = Math.min(visible + PAGE_SIZE, filtered.length);
      setLoadStatus(
        `Loaded ${next - shown.length} more recipes. Showing ${next} of ${filtered.length}.`,
      );
      setVisible(next);
      setLoading(false);
    }, 300);
  };

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Discover recipes</h1>
        <p className="text-muted-foreground">
          Weeknight dinners, slow weekend bakes, and everything in between.
        </p>
      </div>

      <RecipeSearchBar
        value={query}
        onValueChange={setQuery}
        onClear={reset}
        onSubmit={setQuery}
        statusMessage={searchStatus}
        placeholder="Search recipes, ingredients, or cuisines…"
      />

      {/* App-owned filter chips (not CategoryBadge, which is display-only). */}
      <div className="flex flex-col gap-2">
        <span id="category-filter-label" className="text-sm font-medium">
          Category
        </span>
        <ToggleGroup
          aria-labelledby="category-filter-label"
          value={[category]}
          onValueChange={(next) => setCategory(next[0] ?? "ALL")}
        >
          {CATEGORIES.map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              variant="outline"
              size="sm"
              className="rounded-full aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
            >
              {value === "ALL" ? "All" : formatTagLabel(value)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <section
        aria-labelledby="results-heading"
        className="flex flex-col gap-4"
      >
        <h2 id="results-heading" className="text-xl font-semibold">
          {category === "ALL"
            ? "All recipes"
            : `${formatTagLabel(category)} recipes`}
        </h2>

        {filtered.length === 0 ? (
          <Empty className="border bg-card">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle render={<h3 />}>
                {q
                  ? `No recipes match “${query.trim()}”`
                  : "No recipes in this category yet"}
              </EmptyTitle>
              <EmptyDescription>
                Try a different ingredient or browse by category.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={reset}>
                Clear filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  title={recipe.title}
                  description={recipe.description}
                  imageUrl={recipe.imageUrl}
                  tags={[...(recipe.tags ?? [])]}
                  allergens={[...(recipe.allergens ?? [])]}
                  prepTime={recipe.prepTime}
                  cookTime={recipe.cookTime}
                  headingLevel={3}
                  href={`#${recipe.id}`}
                  action={
                    <FavoriteButton
                      recipeTitle={recipe.title}
                      pressed={favorites.has(recipe.id)}
                      onPressedChange={(saved) =>
                        setFavorites((current) => {
                          const next = new Set(current);
                          if (saved) next.add(recipe.id);
                          else next.delete(recipe.id);
                          return next;
                        })
                      }
                    />
                  }
                />
              ))}
            </div>
            <LoadMore
              hasMore={shown.length < filtered.length}
              loading={loading}
              onLoadMore={loadMore}
              statusMessage={loadStatus}
              endMessage="You've seen every recipe."
            />
          </>
        )}
      </section>
    </main>
  );
}

const meta = {
  title: "KitchenKin/Patterns/RecipeDiscovery",
  component: RecipeDiscoveryPage,
  parameters: {
    layout: "fullscreen",
    kkds: { bare: true },
    docs: {
      description: {
        component:
          "A searchable, filterable recipe grid (docs/patterns.md §1): page `h1`, `RecipeSearchBar` in a search landmark, app-owned filter chips, a 1→2→3 column `RecipeCard` grid with `FavoriteButton` in each card's `action` slot, and `LoadMore`. Cards are `h3` under the results `h2`.",
      },
    },
  },
} satisfies Meta<typeof RecipeDiscoveryPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("main")).toBeInTheDocument();
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Discover recipes" }),
    ).toBeVisible();
    await expect(canvas.getByRole("search")).toBeInTheDocument();
    await expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(6);
    // Each card's favorite toggle is a separate control, named for its recipe.
    await expect(
      canvas.getByRole("button", {
        name: "Save Mango Avocado Salad to favorites",
      }),
    ).toHaveAttribute("aria-pressed", "true");
  },
};

export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};

export const SearchAndFavorite: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(
      canvas.getByRole("searchbox", { name: "Search recipes" }),
      "curry",
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(1),
    );
    const favorite = canvas.getByRole("button", {
      name: "Save Weeknight Chickpea Curry to favorites",
    });
    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-pressed", "true");
  },
};

export const FilterByCategory: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Dessert" }));
    await expect(
      canvas.getByRole("heading", { level: 2, name: "Dessert recipes" }),
    ).toBeVisible();
    await waitFor(() =>
      expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(2),
    );
  },
};

export const NoResults: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox", { name: "Search recipes" });
    await userEvent.type(input, "quinoa");
    await expect(
      await canvas.findByRole("heading", {
        level: 3,
        name: "No recipes match “quinoa”",
      }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear filters" }),
    );
    await expect(input).toHaveValue("");
    await waitFor(() =>
      expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(6),
    );
  },
};

export const LoadAllPages: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Load more recipes" }),
    );
    await waitFor(() =>
      expect(canvas.getAllByRole("heading", { level: 3 })).toHaveLength(9),
    );
    await waitFor(() =>
      expect(canvasElement.ownerDocument.activeElement).toHaveTextContent(
        "You've seen every recipe.",
      ),
    );
  },
};
