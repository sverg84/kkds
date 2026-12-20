/**
 * @sverg84/kkds-mobile — Public API surface
 *
 * React Native components for KitchenKin, built on the same tokens, domain
 * helpers and shared hooks (`@sverg84/kkds-common`, `@sverg84/kkds-common/react`)
 * as `@sverg84/kkds-web`. Every component runs in Expo Go: the only native
 * peer is `react-native-svg` (for `lucide-react-native` icons). Images,
 * image picking, fonts and storage are passed in by the app.
 *
 * ─── Theme ────────────────────────────────────────────────────────────────────
 *   KkdsThemeProvider, useKkdsTheme, useThemedStyles, createKkdsTheme,
 *   QUICKSAND_FONTS, withAlpha, motionToAnimated, parseEasing
 *
 * ─── Primitives ───────────────────────────────────────────────────────────────
 *   Text, Heading, Icon, Button, Card, Badge, Separator, Spinner, Skeleton,
 *   Empty, Alert, Input, Textarea, Field, FieldError, TextField, Checkbox,
 *   Switch, Tabs, Dialog, AlertDialog, Select, Avatar, announce, useAnnounce
 *
 * ─── KitchenKin components ───────────────────────────────────────────────────
 *   RecipeCard, RecipeCardSkeleton, RecipeImage, RecipeMetadata,
 *   RecipeAuthor, CategoryBadge, AllergenBadge, DietaryBadge, AllergenList,
 *   SectionHeading, IngredientList, RecipeSteps, FavoriteButton,
 *   ServingsStepper, TagPicker, LoadMore, RecipeSearchBar,
 *   RepeatableFieldList, IngredientEditor, StepEditor, ImagePickerField
 *
 * ─── From @sverg84/kkds-common ───────────────────────────────────────────────
 *   tokens, nativeTokens, motion, domain types and helpers, editor row
 *   helpers, ThemePreference
 */

// ── Theme ──────────────────────────────────────────────────────────────────────
export * from "./theme/theme";
export * from "./theme/motion";

// ── Primitives ─────────────────────────────────────────────────────────────────
export * from "./primitives/text";
export * from "./primitives/icon";
export * from "./primitives/button";
export * from "./primitives/surfaces";
export * from "./primitives/form";
export * from "./primitives/overlays";
export * from "./primitives/announce";

// ── KitchenKin components ──────────────────────────────────────────────────────
export * from "./kkds/display";
export * from "./kkds/content";
export * from "./kkds/controls";
export * from "./kkds/editors";
export * from "./kkds/image-picker-field";

// ── Platform-neutral re-exports ────────────────────────────────────────────────
export {
  tokens,
  nativeTokens,
  motion,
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
  createRowId,
  isIngredientSection,
  toIngredientEditorEntries,
  fromIngredientEditorEntries,
  findEmptyIngredientSections,
  inferIngredientQuantityField,
  createIngredientItem,
  toStepEditorItems,
  THEME_PREFERENCES,
  isThemePreference,
} from "@sverg84/kkds-common";
export type {
  Tokens,
  NativeTokens,
  Motion,
  MotionSpec,
  AllergenTag,
  DietaryTag,
  RecipeCategory,
  RecipeSummary,
  RecipeDetail,
  RecipeAuthor as RecipeAuthorProfile,
  RecipeIngredient,
  RecipeIngredientGroup,
  RecipeStep,
  RecipeStepInput,
  IngredientEditorEntry,
  IngredientEditorItem,
  IngredientSectionItem,
  IngredientQuantityField,
  StepEditorItem,
  ThemePreference,
  ResolvedTheme,
} from "@sverg84/kkds-common";
