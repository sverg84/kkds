/**
 * @sverg84/kkds-react/server — the React Server Component–safe subset.
 *
 * The main entry (`@sverg84/kkds-react`) is bundled as one `"use client"`
 * module, so a Server Component that imports it only gets client references:
 * it can't call helpers like `isDietaryTag`, and can't pass functions such as
 * `RecipeCard`'s `renderLink`/`renderImage`. Import from here instead in
 * Server Components:
 *
 *   import { RecipeCard, isDietaryTag } from "@sverg84/kkds-react/server";
 *
 * Everything exported here renders on the server: no state, effects, refs,
 * context, or event handlers of its own. Where one of these components uses a
 * client primitive (IngredientList's `checkable` Checkbox, RecipeAuthor's
 * Avatar, Button), the build imports that primitive from the main
 * `"use client"` entry, so it becomes a client island. Interactive components
 * (FavoriteButton, editors, Tabs, Dialog, …) are not exported here; import
 * them from `@sverg84/kkds-react` inside a Client Component, or render them
 * directly from a Server Component with serialisable props.
 * The exception is the theme setup: `ThemeProvider` and `ThemeToggle` are
 * re-exported here as client references, next to the server-only
 * `ThemeScript`, so a root layout can import all three from this entry.
 *
 * Both entries are built from the same source, and `test/server-entry.test.ts`
 * fails if a module reachable from here starts using client-only APIs.
 */

// ── Layer 3: KKDS semantic components ────────────────────────────────────────
export * from "./components/kkds/allergen-badge";
export * from "./components/kkds/allergen-list";
export * from "./components/kkds/category-badge";
export * from "./components/kkds/dietary-badge";
export * from "./components/kkds/ingredient-list";
export * from "./components/kkds/recipe-author";
export * from "./components/kkds/recipe-card";
export * from "./components/kkds/recipe-card-skeleton";
export * from "./components/kkds/recipe-image";
export * from "./components/kkds/recipe-metadata";
export * from "./components/kkds/recipe-steps";

// ── Layer 2: KKDS custom primitives ──────────────────────────────────────────
export * from "./components/ui/alert";
export * from "./components/ui/empty";
export * from "./components/ui/spinner";
export * from "./components/ui/theme-script";
export * from "./components/ui/visually-hidden";
// Client components, exported as client references so a root layout can
// render the whole theme setup from this entry.
export {
  ThemeProvider,
  ThemeToggle,
  type ThemeProviderProps,
  type ThemeToggleProps,
} from "./components/ui/theme";

// ── Layer 1: primitives without client state ─────────────────────────────────
export * from "./components/ui/aspect-ratio";
export * from "./components/ui/badge";
export * from "./components/ui/button";
export * from "./components/ui/button-link";
export * from "./components/ui/card";
export * from "./components/ui/input";
export * from "./components/ui/skeleton";
export * from "./components/ui/textarea";

// ── Utilities ─────────────────────────────────────────────────────────────────
export * from "./lib/utils";
export {
  THEME_STORAGE_KEY,
  getThemeScript,
  isThemePreference,
  type ResolvedTheme,
  type ThemePreference,
  type ThemeScriptOptions,
} from "./lib/theme-script";

// ── Tokens, motion, domain types/helpers, contracts (platform-neutral) ─────
export * from "./common-exports";
