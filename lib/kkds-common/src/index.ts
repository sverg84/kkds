/**
 * @sverg84/kkds-common — Public API surface
 *
 * Platform-neutral tokens, types, motion semantics, and domain contracts for
 * the KitchenKin Design System. This package has zero framework dependencies —
 * no React, no React Native, no DOM, no CSS.
 *
 * ─── Tokens ──────────────────────────────────────────────────────────────────
 *   tokens  — portable design token object (colors as hex, motion as CSS strings)
 *   Tokens  — TypeScript type for the tokens object
 *
 * ─── Motion ──────────────────────────────────────────────────────────────────
 *   motion    — semantic motion intents composed from duration + easing primitives
 *   MotionSpec — { duration: number, ease: string }
 *   Motion    — typeof motion
 *
 * ─── Domain types ────────────────────────────────────────────────────────────
 *   AllergenTag, AllergenTagMeta, ALLERGEN_META, allergenLabel, allergenMeta
 *   DietaryTag, DietaryTagMeta, DIETARY_META, dietaryLabel, dietaryMeta,
 *     isDietaryTag, normalizeTagKey
 *   RecipeCategory, RECIPE_CATEGORIES, categoryLabel
 *   RecipeSummary, RecipeDetail, RecipeAuthor, RecipeIngredient, RecipeStep,
 *     RecipeStepInput, RecipeIngredientGroup, ingredientQuantity,
 *     groupIngredients, normalizeRecipeSteps, parseQuantity,
 *     parseQuantityRange, formatQuantity, scaleQuantity, formatDuration,
 *     toIsoDuration
 *
 * ─── Component contracts ─────────────────────────────────────────────────────
 *   RecipeCardContract, RecipeImageContract, RecipeMetadataContract,
 *   RecipeAuthorContract, RecipeSearchBarContract,
 *   AllergenBadgeContract, AllergenListContract, CategoryBadgeContract,
 *   DietaryBadgeContract, IngredientListContract, RecipeStepsContract,
 *   FavoriteButtonContract, ServingsStepperContract, TagPickerContract,
 *   LoadMoreContract,
 *   EmptyContract, SpinnerContract
 */

// ── Tokens ─────────────────────────────────────────────────────────────────────
export { tokens, type Tokens } from "./generated/tokens";
export { default as defaultTokens } from "./generated/tokens";

// ── Motion ─────────────────────────────────────────────────────────────────────
export { motion, type Motion, type MotionSpec } from "./motion";

// ── Allergen domain ────────────────────────────────────────────────────────────
export {
  ALLERGEN_META,
  allergenLabel,
  allergenMeta,
  DIETARY_META,
  dietaryLabel,
  dietaryMeta,
  isDietaryTag,
  normalizeTagKey,
  type AllergenTag,
  type AllergenTagMeta,
  type DietaryTag,
  type DietaryTagMeta,
} from "./types/allergens";

// ── Recipe domain ──────────────────────────────────────────────────────────────
export {
  RECIPE_CATEGORIES,
  categoryLabel,
  ingredientQuantity,
  groupIngredients,
  normalizeRecipeSteps,
  parseQuantity,
  parseQuantityRange,
  formatQuantity,
  scaleQuantity,
  formatDuration,
  toIsoDuration,
  type RecipeCategory,
  type RecipeSummary,
  type RecipeDetail,
  type RecipeAuthor,
  type RecipeIngredient,
  type RecipeIngredientGroup,
  type RecipeStep,
  type RecipeStepInput,
} from "./types/recipe";

// ── Component contracts ────────────────────────────────────────────────────────
export type {
  RecipeCardContract,
  RecipeImageContract,
  RecipeMetadataContract,
  RecipeAuthorContract,
  RecipeSearchBarContract,
  AllergenBadgeContract,
  AllergenListContract,
  CategoryBadgeContract,
  DietaryBadgeContract,
  EmptyContract,
  IngredientListContract,
  RecipeStepsContract,
  FavoriteButtonContract,
  ServingsStepperContract,
  TagPickerContract,
  LoadMoreContract,
  SpinnerContract,
} from "./types/components";
