/**
 * Platform-neutral re-exports from @sverg84/kkds-common, shared by the
 * client entry (index.ts) and the server entry (server.ts).
 */

// ── Tokens ────────────────────────────────────────────────────────────────────
export { tokens, type Tokens } from "@sverg84/kkds-common";

// ── Motion (semantic, platform-neutral) ───────────────────────────────────────
export { motion } from "@sverg84/kkds-common";
export type { Motion, MotionSpec } from "@sverg84/kkds-common";

// ── Domain types and constants (platform-neutral) ─────────────────────────────
export {
  ALLERGEN_META,
  allergenLabel,
  allergenMeta,
  DIETARY_META,
  dietaryLabel,
  dietaryMeta,
  isDietaryTag,
  normalizeTagKey,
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
} from "@sverg84/kkds-common";
export type {
  AllergenTag,
  AllergenTagMeta,
  DietaryTag,
  DietaryTagMeta,
  RecipeCategory,
  RecipeSummary,
  RecipeDetail,
  /** The recipe author data shape — aliased to avoid clash with the RecipeAuthor component. */
  RecipeAuthor as RecipeAuthorProfile,
  RecipeIngredient,
  RecipeIngredientGroup,
  RecipeStep,
  RecipeStepInput,
} from "@sverg84/kkds-common";

// ── Platform-neutral component contracts ──────────────────────────────────────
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
} from "@sverg84/kkds-common";
