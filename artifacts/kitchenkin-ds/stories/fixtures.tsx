/**
 * Shared sample data for stories. Images are inline SVG data URIs, so stories
 * render the same offline and in CI (no network, no flaky screenshots).
 */
import type {
  RecipeAuthorProfile,
  RecipeDetail,
  RecipeIngredient,
  RecipeStep,
  RecipeSummary,
} from "../src";

/** A warm, food-toned placeholder "photo" as an SVG data URI. */
export function photo(hue: number, label = ""): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="hsl(${hue} 70% 62%)"/>
    <stop offset="1" stop-color="hsl(${(hue + 30) % 360} 60% 38%)"/>
  </linearGradient></defs>
  <rect width="640" height="360" fill="url(#g)"/>
  <circle cx="320" cy="190" r="110" fill="hsl(${hue} 30% 96%)" opacity=".9"/>
  <circle cx="320" cy="190" r="74" fill="hsl(${(hue + 15) % 360} 65% 55%)" opacity=".85"/>
  <text x="24" y="340" font-family="sans-serif" font-size="18" fill="white" opacity=".8">${label}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const IMAGES = {
  carbonara: photo(38, "Carbonara"),
  salad: photo(95, "Salad"),
  curry: photo(18, "Curry"),
  cake: photo(10, "Cake"),
  soup: photo(140, "Soup"),
  portrait: photo(200),
} as const;

export const RECIPES = [
  {
    id: "pasta-carbonara",
    title: "Pasta Carbonara",
    description:
      "A classic Roman pasta dish made with eggs, Pecorino Romano, guanciale, and black pepper. Rich, silky, and deeply satisfying.",
    imageUrl: IMAGES.carbonara,
    tags: ["ITALIAN", "DINNER", "QUICK"],
    allergens: ["DAIRY", "EGGS", "WHEAT"],
    prepTime: "10 min",
    cookTime: "20 min",
  },
  {
    id: "mango-avocado-salad",
    title: "Mango Avocado Salad",
    description:
      "Bright, fresh, and full of tropical flavour. A weeknight salad that comes together in minutes.",
    imageUrl: IMAGES.salad,
    tags: ["VEGAN", "GLUTEN_FREE", "SALAD"],
    prepTime: "15 min",
    cookTime: null,
  },
  {
    id: "chickpea-curry",
    title: "Weeknight Chickpea Curry",
    description:
      "Coconut milk, warming spices, and pantry chickpeas. Ready in half an hour.",
    imageUrl: IMAGES.curry,
    tags: ["INDIAN", "VEGETARIAN", "DINNER"],
    allergens: ["TREE_NUTS"],
    prepTime: "10 min",
    cookTime: "25 min",
  },
  {
    id: "chocolate-lava-cake",
    title: "Chocolate Lava Cake",
    description:
      "Warm individual chocolate cakes with a molten centre. The ultimate dinner party dessert.",
    imageUrl: null,
    tags: ["DESSERT", "FRENCH"],
    allergens: ["DAIRY", "EGGS", "WHEAT"],
    prepTime: "15 min",
    cookTime: "12 min",
  },
] as const satisfies readonly RecipeSummary[];

/** A title and description long enough to test clamping and wrapping. */
export const LONG_RECIPE = {
  id: "long-title",
  title:
    "Slow-Roasted Heirloom Tomato and Caramelised Shallot Galette with Whipped Ricotta and Basil Oil",
  description:
    "A flaky, buttery pastry crust piled with slow-roasted heirloom tomatoes, jammy caramelised shallots, and a generous layer of lemon-whipped ricotta, finished with a bright basil oil. Perfect for a long summer lunch with friends, and just as good cold the next day.",
  imageUrl: IMAGES.soup,
  tags: ["FRENCH", "LUNCH", "VEGETARIAN", "SUMMER", "BAKING", "ENTERTAINING"],
  allergens: ["DAIRY", "WHEAT", "EGGS", "MUSTARD"],
  prepTime: "45 min",
  cookTime: "1 hr 10 min",
} satisfies RecipeSummary;

export const INGREDIENTS: RecipeIngredient[] = [
  { id: "i1", quantity: "400", unit: "g", name: "spaghetti" },
  {
    id: "i2",
    quantity: "150",
    unit: "g",
    name: "guanciale",
    note: "or pancetta",
  },
  { id: "i3", quantity: "4", name: "egg yolks" },
  { id: "i4", quantity: "1", name: "whole egg" },
  {
    id: "i5",
    quantity: "1/2",
    unit: "cup",
    name: "Pecorino Romano",
    note: "finely grated",
  },
  { id: "i6", quantity: null, name: "black pepper", note: "to taste" },
];

export const STEPS: RecipeStep[] = [
  {
    step: 1,
    instruction:
      "Bring a large pot of well-salted water to the boil and cook the spaghetti until al dente.",
  },
  {
    step: 2,
    instruction:
      "Meanwhile, crisp the guanciale in a dry pan over medium heat until golden.",
    tip: "Start it in a cold pan so the fat renders slowly.",
  },
  {
    step: 3,
    instruction:
      "Whisk the yolks, whole egg, and most of the cheese with plenty of black pepper.",
  },
  {
    step: 4,
    instruction:
      "Toss the drained pasta with the guanciale off the heat, then stir in the egg mixture, loosening with pasta water until glossy.",
    tip: "Keep the pan off the heat or the eggs will scramble.",
  },
];

export const AUTHOR: RecipeAuthorProfile = {
  id: "maria-rossi",
  displayName: "Maria Rossi",
  avatarUrl: IMAGES.portrait,
  subtitle: "Home cook · 42 recipes",
};

export const RECIPE_DETAIL: RecipeDetail = {
  ...RECIPES[0],
  tags: [...RECIPES[0].tags],
  allergens: [...RECIPES[0].allergens],
  author: AUTHOR,
  ingredients: INGREDIENTS,
  steps: STEPS,
  servings: 4,
  totalTime: "30 min",
  favoriteCount: 128,
  isFavorited: false,
};

/** Many options, for searchable pickers and overflow. */
export const CUISINES = [
  "American",
  "Brazilian",
  "Chinese",
  "Ethiopian",
  "French",
  "Greek",
  "Indian",
  "Italian",
  "Japanese",
  "Korean",
  "Lebanese",
  "Mexican",
  "Moroccan",
  "Peruvian",
  "Spanish",
  "Thai",
  "Turkish",
  "Vietnamese",
];
