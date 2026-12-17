/**
 * KitchenKin recipe domain model.
 *
 * Platform-neutral — no DOM, no React, no framework dependencies.
 * These types describe the data layer; rendering is left to platform packages.
 */

import type { AllergenTag, DietaryTag } from './allergens';

// ─── Primitive recipe vocabulary ──────────────────────────────────────────────

/**
 * Recipe category / cuisine identifier. Values here are examples from the first
 * release; the system uses open-ended strings so the backend can extend the list
 * without requiring a client update.
 */
export type RecipeCategory =
  | 'ITALIAN'
  | 'MEXICAN'
  | 'ASIAN'
  | 'MEDITERRANEAN'
  | 'AMERICAN'
  | 'FRENCH'
  | 'INDIAN'
  | 'JAPANESE'
  | 'THAI'
  | 'GREEK'
  | 'MIDDLE_EASTERN'
  | 'DESSERT'
  | 'BREAKFAST'
  | 'LUNCH'
  | 'DINNER'
  | 'SNACK'
  | 'DRINK'
  | (string & {});

/** Well-known category display labels. Falls back to a humanised raw value. */
export const RECIPE_CATEGORIES: Record<string, string> = {
  ITALIAN:        'Italian',
  MEXICAN:        'Mexican',
  ASIAN:          'Asian',
  MEDITERRANEAN:  'Mediterranean',
  AMERICAN:       'American',
  FRENCH:         'French',
  INDIAN:         'Indian',
  JAPANESE:       'Japanese',
  THAI:           'Thai',
  GREEK:          'Greek',
  MIDDLE_EASTERN: 'Middle Eastern',
  DESSERT:        'Dessert',
  BREAKFAST:      'Breakfast',
  LUNCH:          'Lunch',
  DINNER:         'Dinner',
  SNACK:          'Snack',
  DRINK:          'Drink',
} as const;

/**
 * Returns the display label for a category identifier.
 * Falls back to a humanised form for unknown identifiers.
 */
export function categoryLabel(category: string): string {
  const known = RECIPE_CATEGORIES[category];
  if (known) return known;
  return category
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Recipe summary (list / card view) ────────────────────────────────────────

/**
 * The minimal data shape required to render a recipe summary card.
 * This is what the list API returns and what RecipeCard / its mobile equivalent
 * consumes as data — not as props (those may differ per platform).
 */
export interface RecipeSummary {
  id: string;
  title: string;
  description?: string | null;
  /** Absolute URL to the primary food photograph. */
  imageUrl?: string | null;
  /** Preparation time as a human-readable string, e.g. `"15 min"`. */
  prepTime?: string | null;
  /** Cooking time as a human-readable string, e.g. `"30 min"`. */
  cookTime?: string | null;
  /** Category and dietary labels. Mix of RecipeCategory and DietaryTag values. */
  tags?: (RecipeCategory | DietaryTag)[];
  /** Allergens the recipe contains, e.g. `["DAIRY", "TREE_NUTS"]`. */
  allergens?: AllergenTag[];
}

// ─── Recipe detail (full recipe view) ─────────────────────────────────────────

/** A single measured ingredient. */
export interface RecipeIngredient {
  /** Stable id, when the data layer has one (used as a React key / row id). */
  id?: string;
  name: string;
  /**
   * Amount as written, e.g. `"2"`, `"1/2"`, `"2 1/2"`. Either `quantity` or
   * its alias `amount` (KitchenKin's field name) may be supplied; use
   * `ingredientQuantity()` to read whichever is present.
   */
  quantity?: string | null;
  /** Alias of `quantity`. */
  amount?: string | null;
  unit?: string | null;
  note?: string | null;
}

/** Returns the ingredient's amount from `quantity` or its `amount` alias. */
export function ingredientQuantity(ingredient: RecipeIngredient): string | null {
  return ingredient.quantity ?? ingredient.amount ?? null;
}

/** A single recipe instruction step. */
export interface RecipeStep {
  step: number;
  instruction: string;
  /** Optional tip or note for the step. */
  tip?: string | null;
}

/** A step as some data layers store it: a full `RecipeStep` or a plain string. */
export type RecipeStepInput = RecipeStep | string;

/**
 * Normalises steps to `RecipeStep[]`. Plain strings (KitchenKin's
 * `instructions: string[]`) are numbered by position, starting at 1.
 */
export function normalizeRecipeSteps(steps: readonly RecipeStepInput[]): RecipeStep[] {
  return steps.map((step, index) =>
    typeof step === 'string' ? { step: index + 1, instruction: step } : step,
  );
}

/** A recipe author / creator profile. */
export interface RecipeAuthor {
  id: string;
  /** Display name. `null` when the user has not set one (render a fallback). */
  displayName: string | null;
  /** Absolute URL to the author's avatar photograph. */
  avatarUrl?: string | null;
  /** Short author bio or subtitle, e.g. `"Home baker · 42 recipes"`. */
  subtitle?: string | null;
}

/** Full recipe detail — superset of RecipeSummary. */
export interface RecipeDetail extends RecipeSummary {
  author?: RecipeAuthor | null;
  ingredients: RecipeIngredient[];
  steps: RecipeStepInput[];
  servings?: number | null;
  totalTime?: string | null;
  /** Number of times the recipe has been saved to favorites. */
  favoriteCount?: number | null;
  isFavorited?: boolean;
}

// ─── Quantity scaling ─────────────────────────────────────────────────────────

const NICE_FRACTIONS: ReadonlyArray<[number, string]> = [
  [1 / 8, '1/8'],
  [1 / 4, '1/4'],
  [1 / 3, '1/3'],
  [3 / 8, '3/8'],
  [1 / 2, '1/2'],
  [5 / 8, '5/8'],
  [2 / 3, '2/3'],
  [3 / 4, '3/4'],
  [7 / 8, '7/8'],
]

/**
 * Parses a written quantity — `"2"`, `"1/2"`, `"2 1/2"`, `"1.25"` — into a
 * number. Returns `null` for anything else (`"a pinch"`, `"2-3"`).
 */
export function parseQuantity(quantity: string): number | null {
  const text = quantity.trim();
  const mixed = text.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const [, whole, num, den] = mixed.map(Number) as [number, number, number, number];
    return den ? whole + num / den : null;
  }
  const fraction = text.match(/^(\d+)\/(\d+)$/);
  if (fraction) {
    const [, num, den] = fraction.map(Number) as [number, number, number];
    return den ? num / den : null;
  }
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null;
}

/**
 * Formats a number as a cook-friendly quantity:
 * - 10 and above round to whole numbers (`187.5` → `"188"`);
 * - below 10, whole numbers plus the nearest common fraction in eighths or
 *   thirds (`2.5` → `"2 1/2"`, `0.625` → `"5/8"`, `0.333` → `"1/3"`);
 * - anything else falls back to up to two decimals.
 */
export function formatQuantity(value: number): string {
  if (value >= 10) return String(Math.round(value));
  const whole = Math.floor(value);
  const remainder = value - whole;
  if (remainder < 0.04) return String(whole);
  if (remainder > 0.96) return String(whole + 1);
  let best: [number, string] | undefined;
  for (const candidate of NICE_FRACTIONS) {
    if (!best || Math.abs(remainder - candidate[0]) < Math.abs(remainder - best[0])) {
      best = candidate;
    }
  }
  if (best && Math.abs(remainder - best[0]) < 0.04) {
    return whole > 0 ? `${whole} ${best[1]}` : best[1];
  }
  return String(Math.round(value * 100) / 100);
}

/**
 * Multiplies a written quantity by `factor` (e.g. servings 6 / 4 = 1.5).
 * Unparseable quantities are returned unchanged.
 */
export function scaleQuantity(quantity: string, factor: number): string {
  if (factor === 1) return quantity;
  const parsed = parseQuantity(quantity);
  return parsed === null ? quantity : formatQuantity(parsed * factor);
}
