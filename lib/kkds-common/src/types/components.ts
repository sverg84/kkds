/**
 * Platform-neutral component contracts for the KitchenKin Design System.
 *
 * These interfaces describe what each semantic component represents and what
 * data it needs — independent of how it is rendered on any platform.
 *
 * Rules for contracts:
 *   - NO DOM types (HTMLElement, MouseEvent, href, etc.)
 *   - NO React types (ReactNode, RefObject, etc.)
 *   - NO CSS class strings
 *   - Prefer callbacks named onX that carry platform-neutral payloads
 *   - Props that are web-only (href, ref, renderLink) remain in the web
 *     implementation only
 *
 * Each contract is intentionally minimal. Platform implementations may extend
 * them with platform-specific props (e.g. RecipeCardWebProps extends
 * RecipeCardContract and adds href, className, etc.).
 */

import type { AllergenTag, DietaryTag } from "./allergens";
import type {
  RecipeCategory,
  RecipeIngredient,
  RecipeStepInput,
} from "./recipe";

// ─── Layer 3: KitchenKin Semantic Components ──────────────────────────────────

/**
 * RecipeCard — primary recipe content unit.
 *
 * Concept:
 *   A canonical recipe summary that displays the food photograph, title,
 *   category/dietary tags, a short description, and timing metadata in a
 *   consistent hierarchy that works across discovery, favorites, and profile grids.
 *
 * Navigation is platform-specific and intentionally omitted here:
 *   - Web: `href` and/or `renderLink` on `@sverg84/kkds-web` RecipeCard
 *   - Mobile (future): press/navigation handlers on the native implementation
 *
 * Intentionally NOT in this contract:
 *   - href / url / onPress — platform navigation
 *   - className / style — platform styling
 */
export interface RecipeCardContract {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  tags?: (RecipeCategory | DietaryTag)[];
  /** Allergens the recipe contains. */
  allergens?: AllergenTag[];
  prepTime?: string | null;
  cookTime?: string | null;
  /** Prep time in whole minutes; formatted for display. Takes precedence over `prepTime`. */
  prepMinutes?: number | null;
  /** Cook time in whole minutes; formatted for display. Takes precedence over `cookTime`. */
  cookMinutes?: number | null;
}

/** RecipeImage — aspect-ratio constrained food photograph. */
export interface RecipeImageContract {
  src?: string | null;
  /**
   * Accessible alt text. Required.
   * Pass an empty string for intentionally decorative images.
   */
  alt: string;
  /**
   * Aspect ratio expressed as a decimal (width / height).
   * Default: 16/9. Common values: 1 (square), 4/3, 3/2.
   */
  aspectRatio?: number;
}

/** RecipeMetadata — compact prep/cook time (and optional servings) row. */
export interface RecipeMetadataContract {
  prepTime?: string | null;
  cookTime?: string | null;
  /** Prep time in whole minutes; formatted for display. Takes precedence over `prepTime`. */
  prepMinutes?: number | null;
  /** Cook time in whole minutes; formatted for display. Takes precedence over `cookTime`. */
  cookMinutes?: number | null;
  /** Servings count or label, e.g. 4 or "4 servings". */
  servings?: string | number | null;
  /** What the recipe makes, e.g. "24 cookies". Shown as "Makes 24 cookies". */
  yieldLabel?: string | null;
}

/** RecipeAuthor — avatar and display name identity row. */
export interface RecipeAuthorContract {
  /** Display name. `null`/empty renders the fallback name ("Unknown cook"). */
  name: string | null;
  avatarUrl?: string | null;
  /** Short subtitle, e.g. "Home baker · 42 recipes". */
  subtitle?: string | null;
  /** Visual size. `"sm"` for inline layouts; `"default"` for profile headers. */
  size?: "default" | "sm";
}

/** RecipeSearchBar — controlled search input with clear action. */
export interface RecipeSearchBarContract {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

/** AllergenBadge — dietary constraint and allergen warning label. */
export interface AllergenBadgeContract {
  /** Allergen identifier the recipe contains, e.g. `"DAIRY"` or `"TreeNuts"`. */
  tag: string;
}

/** DietaryBadge — what a recipe is suitable for or free from. */
export interface DietaryBadgeContract {
  /** Dietary identifier, e.g. `"VEGAN"` or `"GLUTEN_FREE"`. */
  tag: string;
}

/** AllergenList — grouped "Contains" allergen summary. */
export interface AllergenListContract {
  allergens: string[];
  /** Group heading. Default: "Contains". */
  title?: string;
}

/** CategoryBadge — recipe category / cuisine label. */
export interface CategoryBadgeContract {
  /** Raw category identifier, e.g. `"ITALIAN"`. */
  label: string;
}

// ─── Layer 2: KKDS Custom Primitives ─────────────────────────────────────────

/**
 * Empty state — platform-neutral *content model* for absent content.
 *
 * Web implements this as a compound component (`Empty`, `EmptyHeader`,
 * `EmptyMedia`, `EmptyTitle`, `EmptyDescription`, `EmptyContent`), not a single
 * prop bag. These fields describe the semantic content those parts compose.
 */
export interface EmptyContract {
  /** Icon or media hint (platform maps to an icon name or node). */
  icon?: string;
  title?: string;
  description?: string;
  /** Label for the primary call-to-action, if present. */
  actionLabel?: string;
  onAction?: () => void;
}

/** Spinner — indeterminate loading indicator. */
export interface SpinnerContract {
  size?: "sm" | "default" | "lg";
  /** Accessible label for screen readers. */
  label?: string;
}

// ─── Recipe detail and editing composites ─────────────────────────────────────

/** IngredientList — measured ingredients, optionally scaled and checkable. */
export interface IngredientListContract {
  /** Rows with a `section` are grouped under that heading, in list order. */
  ingredients: RecipeIngredient[];
  /** Multiplier applied to parseable quantities, e.g. 1.5 for 6 of 4 servings. */
  scale?: number;
  /** Lets cooks tick ingredients off. */
  checkable?: boolean;
  title?: string;
}

/** RecipeSteps — ordered instructions with optional tips. */
export interface RecipeStepsContract {
  steps: RecipeStepInput[];
  title?: string;
}

/** FavoriteButton — save/unsave toggle for a recipe. */
export interface FavoriteButtonContract {
  recipeTitle: string;
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void | Promise<void>;
}

/** ServingsStepper — numeric servings control. */
export interface ServingsStepperContract {
  value?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

/** TagPicker — multi-select of tags as toggle chips. */
export interface TagPickerContract {
  legend: string;
  options: { value: string; label: string }[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
}

/** LoadMore — paged list continuation with announced results. */
export interface LoadMoreContract {
  hasMore: boolean;
  loading?: boolean;
  onLoadMore: () => void;
  statusMessage?: string;
}
