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
   * Amount as written, e.g. `"2"`, `"1/2"`, `"2 1/2"`, or a range like
   * `"2-3"`. Either `quantity` or its alias `amount` (KitchenKin's field
   * name) may be supplied; use `ingredientQuantity()` to read whichever is
   * present. Leave it empty for "salt, to taste".
   */
  quantity?: string | null;
  /** Alias of `quantity`. */
  amount?: string | null;
  /** Leave empty for counted items: "3 large eggs". */
  unit?: string | null;
  /** Preparation or other detail, e.g. `"finely chopped"`, `"to taste"`. */
  note?: string | null;
  /**
   * Heading of the group this ingredient belongs to, e.g. `"For the sauce"`.
   * Consecutive rows with the same section form one group; `null` rows
   * before the first section are ungrouped.
   */
  section?: string | null;
  /** The recipe works without it. */
  optional?: boolean | null;
}

/** Consecutive ingredients that share a section. `section` is `null` for ungrouped rows. */
export interface RecipeIngredientGroup<T extends RecipeIngredient = RecipeIngredient> {
  section: string | null;
  ingredients: T[];
}

/**
 * Groups consecutive ingredients by `section`, keeping list order. Empty or
 * whitespace-only sections count as ungrouped. A section that appears again
 * after another one starts a new group.
 */
export function groupIngredients<T extends RecipeIngredient>(
  ingredients: readonly T[],
): RecipeIngredientGroup<T>[] {
  const groups: RecipeIngredientGroup<T>[] = [];
  for (const ingredient of ingredients) {
    const section = ingredient.section?.trim() || null;
    const last = groups[groups.length - 1];
    if (last && last.section === section) {
      last.ingredients.push(ingredient);
    } else {
      groups.push({ section, ingredients: [ingredient] });
    }
  }
  return groups;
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
 * number. Returns `null` for anything else (`"a pinch"`, `"2-3"`); see
 * `parseQuantityRange` for ranges.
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

const RANGE_SEPARATOR = /^(.+?)\s*(?:-|\u2013|\u2014|\bto\b)\s*(.+)$/;

/**
 * Parses a written range — `"2-3"`, `"2–3"`, `"1/2 to 1"` — into its two
 * ends. A plain quantity parses as `{ min, max }` with equal ends. Returns
 * `null` when either end isn't a quantity, or when `max < min`.
 */
export function parseQuantityRange(
  quantity: string,
): { min: number; max: number } | null {
  const single = parseQuantity(quantity);
  if (single !== null) return { min: single, max: single };
  const range = quantity.trim().match(RANGE_SEPARATOR);
  if (!range) return null;
  const min = parseQuantity(range[1]!);
  const max = parseQuantity(range[2]!);
  if (min === null || max === null || max < min) return null;
  return { min, max };
}

/**
 * Multiplies a written quantity by `factor` (e.g. servings 6 / 4 = 1.5).
 * Ranges scale at both ends and are written back with a hyphen
 * (`"2-3"` × 2 → `"4-6"`). Unparseable quantities are returned unchanged.
 */
export function scaleQuantity(quantity: string, factor: number): string {
  if (factor === 1) return quantity;
  const parsed = parseQuantity(quantity);
  if (parsed !== null) return formatQuantity(parsed * factor);
  const range = parseQuantityRange(quantity);
  if (!range) return quantity;
  return `${formatQuantity(range.min * factor)}-${formatQuantity(range.max * factor)}`;
}

// ─── Durations ────────────────────────────────────────────────────────────────

function wholeMinutes(minutes: number): number | null {
  return Number.isFinite(minutes) && minutes >= 0 ? Math.round(minutes) : null;
}

/**
 * Formats whole minutes for display: `45` → `"45 min"`, `75` → `"1 hr 15 min"`,
 * `120` → `"2 hr"`. Returns `""` for negative or non-finite input.
 */
export function formatDuration(minutes: number): string {
  const total = wholeMinutes(minutes);
  if (total === null) return "";
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/**
 * Whole minutes as an ISO 8601 duration for `<time dateTime>`:
 * `75` → `"PT1H15M"`, `0` → `"PT0M"`. Returns `undefined` for negative or
 * non-finite input.
 */
export function toIsoDuration(minutes: number): string | undefined {
  const total = wholeMinutes(minutes);
  if (total === null) return undefined;
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `PT${rest}M`;
  return rest === 0 ? `PT${hours}H` : `PT${hours}H${rest}M`;
}
