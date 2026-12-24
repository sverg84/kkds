/**
 * Sample data for the native stories. Photos are inline SVG data URIs, so
 * stories render the same offline and in CI.
 */
import type { RecipeIngredient, RecipeStep } from "../src";

/** A warm, food-toned placeholder "photo". */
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
  curry: photo(18, "Curry"),
  portrait: photo(200),
} as const;

export const CARBONARA = {
  title: "Pasta Carbonara",
  description:
    "Guanciale, eggs, pecorino and black pepper. Ready in half an hour.",
  imageUrl: IMAGES.carbonara,
  tags: ["ITALIAN", "WEEKNIGHT"],
  allergens: ["EGGS", "DAIRY", "WHEAT"],
  prepMinutes: 10,
  cookMinutes: 20,
};

export const CURRY = {
  title: "Chickpea Coconut Curry",
  description: "A one-pot, plant-based weeknight curry.",
  imageUrl: IMAGES.curry,
  tags: ["VEGAN", "ONE_POT"],
  allergens: [],
  prepMinutes: 15,
  cookMinutes: 25,
};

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
  {
    id: "i4",
    quantity: "1/2",
    unit: "cup",
    name: "Pecorino Romano",
    note: "finely grated",
    section: "To finish",
  },
  {
    id: "i5",
    quantity: null,
    name: "black pepper",
    note: "to taste",
    section: "To finish",
  },
];

export const STEPS: RecipeStep[] = [
  {
    step: 1,
    instruction: "Cook the spaghetti in well-salted water until al dente.",
  },
  {
    step: 2,
    instruction: "Crisp the guanciale in a dry pan over medium heat.",
    tip: "Start it in a cold pan so the fat renders slowly.",
  },
  {
    step: 3,
    instruction:
      "Whisk the yolks and most of the cheese with plenty of pepper.",
  },
  {
    step: 4,
    instruction:
      "Toss everything off the heat, loosening with pasta water until glossy.",
  },
];

export const TAG_OPTIONS = [
  { value: "WEEKNIGHT", label: "Weeknight" },
  { value: "ONE_POT", label: "One pot" },
  { value: "VEGAN", label: "Vegan" },
  { value: "VEGETARIAN", label: "Vegetarian" },
  { value: "GLUTEN_FREE", label: "Gluten-free" },
  { value: "DESSERT", label: "Dessert" },
];
