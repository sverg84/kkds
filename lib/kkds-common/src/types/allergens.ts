/**
 * Allergen and dietary domain model.
 *
 * Two distinct concepts, kept separate on purpose:
 *
 *   - **Allergens** (`AllergenTag`) — what a recipe *contains*: Dairy, Eggs,
 *     Tree nuts… Safety information. Rendered on the web by `AllergenBadge`
 *     with a warning icon, grouped by `AllergenList` under "Contains".
 *   - **Dietary tags** (`DietaryTag`) — what a recipe is *suitable for* or
 *     *free from*: Vegan, Gluten free, Halal… Descriptive. Rendered by
 *     `DietaryBadge`.
 *
 * Platform-neutral — no DOM, no React, no framework dependencies.
 */

/** Converts `"TreeNuts"`, `"tree nuts"`, `"tree-nuts"` → `"TREE_NUTS"`. */
export function normalizeTagKey(tag: string): string {
  return tag
    .trim()
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toUpperCase();
}

function humanize(tag: string): string {
  return normalizeTagKey(tag)
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

// ─── Allergens (contains) ─────────────────────────────────────────────────────

/**
 * Canonical allergen identifiers — the major food allergens a recipe can
 * contain. Values are stable; they may be stored in databases and sent over
 * APIs. Inputs such as KitchenKin's `"TreeNuts"` or `"Dairy"` are accepted by
 * `allergenLabel` / `allergenMeta` and normalised to these keys.
 */
export type AllergenTag =
  | 'DAIRY'
  | 'EGGS'
  | 'FISH'
  | 'GLUTEN'
  | 'PEANUTS'
  | 'SESAME'
  | 'SHELLFISH'
  | 'SOY'
  | 'TREE_NUTS'
  | 'WHEAT'
  | (string & {}); // allow unknown future tags without breaking the type

/** Display metadata for a single allergen or dietary tag. */
export interface AllergenTagMeta {
  /** Short display label shown in the badge. */
  label: string;
  /** Longer description, suitable for a tooltip or detail text. */
  description: string;
}

/** Alias for clarity when describing dietary tags. */
export type DietaryTagMeta = AllergenTagMeta;

/** Lookup table for well-known allergens (what a recipe contains). */
export const ALLERGEN_META: Record<string, AllergenTagMeta> = {
  DAIRY:     { label: 'Dairy',     description: 'Contains milk or milk products' },
  EGGS:      { label: 'Eggs',      description: 'Contains eggs or egg products' },
  FISH:      { label: 'Fish',      description: 'Contains fish' },
  GLUTEN:    { label: 'Gluten',    description: 'Contains gluten-containing grains' },
  PEANUTS:   { label: 'Peanuts',   description: 'Contains peanuts' },
  SESAME:    { label: 'Sesame',    description: 'Contains sesame' },
  SHELLFISH: { label: 'Shellfish', description: 'Contains shellfish or crustaceans' },
  SOY:       { label: 'Soy',       description: 'Contains soy or soy products' },
  TREE_NUTS: { label: 'Tree nuts', description: 'Contains tree nuts' },
  WHEAT:     { label: 'Wheat',     description: 'Contains wheat' },
} as const;

/** Metadata for an allergen, or `undefined` for unknown tags. Accepts any casing. */
export function allergenMeta(tag: string): AllergenTagMeta | undefined {
  return ALLERGEN_META[normalizeTagKey(tag)];
}

/**
 * Display label for an allergen, e.g. `"TreeNuts"` → `"Tree nuts"`.
 * Unknown tags fall back to a humanised form (`"MY_TAG"` → `"My tag"`).
 *
 * For backward compatibility, dietary tags such as `"GLUTEN_FREE"` (which
 * lived in `ALLERGEN_META` in earlier releases) still resolve to their dietary label.
 */
export function allergenLabel(tag: string): string {
  return allergenMeta(tag)?.label ?? dietaryMeta(tag)?.label ?? humanize(tag);
}

// ─── Dietary tags (suitable for / free from) ──────────────────────────────────

/**
 * Canonical dietary identifiers. Values are stable — do not rename them.
 */
export type DietaryTag =
  | 'GLUTEN_FREE'
  | 'DAIRY_FREE'
  | 'NUT_FREE'
  | 'EGG_FREE'
  | 'SOY_FREE'
  | 'SHELLFISH_FREE'
  | 'VEGAN'
  | 'VEGETARIAN'
  | 'PALEO'
  | 'KETO'
  | 'HALAL'
  | 'KOSHER'
  | (string & {});

/** Lookup table for well-known dietary tags. */
export const DIETARY_META: Record<string, DietaryTagMeta> = {
  GLUTEN_FREE:    { label: 'Gluten free',    description: 'Free from gluten-containing grains' },
  DAIRY_FREE:     { label: 'Dairy free',     description: 'Free from dairy and lactose' },
  NUT_FREE:       { label: 'Nut free',       description: 'Free from tree nuts and peanuts' },
  EGG_FREE:       { label: 'Egg free',       description: 'Free from eggs and egg derivatives' },
  SOY_FREE:       { label: 'Soy free',       description: 'Free from soy and soy derivatives' },
  SHELLFISH_FREE: { label: 'Shellfish free', description: 'Free from shellfish and crustaceans' },
  VEGAN:          { label: 'Vegan',          description: 'No animal products of any kind' },
  VEGETARIAN:     { label: 'Vegetarian',     description: 'No meat or fish' },
  PALEO:          { label: 'Paleo',          description: 'Whole-food, grain-free diet' },
  KETO:           { label: 'Keto',           description: 'Low-carbohydrate, high-fat diet' },
  HALAL:          { label: 'Halal',          description: 'Prepared according to Islamic dietary law' },
  KOSHER:         { label: 'Kosher',         description: 'Prepared according to Jewish dietary law' },
} as const;

/** Metadata for a dietary tag, or `undefined` for unknown tags. Accepts any casing. */
export function dietaryMeta(tag: string): DietaryTagMeta | undefined {
  return DIETARY_META[normalizeTagKey(tag)];
}

/** `true` when `tag` is a known dietary tag (e.g. `"VEGAN"`, `"GlutenFree"`). */
export function isDietaryTag(tag: string): boolean {
  return dietaryMeta(tag) !== undefined;
}

/** Display label for a dietary tag, e.g. `"GLUTEN_FREE"` → `"Gluten free"`. */
export function dietaryLabel(tag: string): string {
  return dietaryMeta(tag)?.label ?? humanize(tag);
}
