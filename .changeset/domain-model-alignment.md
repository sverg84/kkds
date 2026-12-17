---
"@sverg84/kkds-react": minor
"@sverg84/kkds-common": minor
---

Align the allergen and recipe domain model with KitchenKin's data.

**Allergens and dietary tags are now separate concepts** (`@sverg84/kkds-common`)

- `AllergenTag` and `ALLERGEN_META` now describe what a recipe *contains*: `DAIRY`, `EGGS`, `FISH`, `GLUTEN`, `PEANUTS`, `SESAME`, `SHELLFISH`, `SOY`, `TREE_NUTS`, `WHEAT`.
- The previous free-from and diet values moved to the new `DietaryTag`, with `DIETARY_META`, `dietaryLabel`, `dietaryMeta` and `isDietaryTag`.
- **Breaking:** `ALLERGEN_META.GLUTEN_FREE` (and the other free-from keys) no longer exist. Read them from `DIETARY_META` instead. `allergenLabel("GLUTEN_FREE")` still returns "Gluten free".
- New `allergenMeta` and `normalizeTagKey`. Lookups accept any casing, so KitchenKin's `"TreeNuts"` resolves to `TREE_NUTS`.

**Recipe types** (`@sverg84/kkds-common`)

- `RecipeSummary.tags` is now `(RecipeCategory | DietaryTag)[]`, and there is a new `allergens?: AllergenTag[]`. `RecipeCardContract` gains `allergens`.
- `RecipeIngredient` gains an optional `id`. It also accepts `amount` as an alias of `quantity`; both are now optional. Use the new `ingredientQuantity()` helper to read either.
- `RecipeDetail.steps` accepts `RecipeStepInput[]` (a `RecipeStep` or a plain string). The new `normalizeRecipeSteps()` numbers plain strings by position.
- `RecipeAuthor.displayName` and `RecipeAuthorContract.name` accept `null`.
- New `DietaryBadgeContract` and `AllergenListContract`. `AllergenBadgeContract` now takes `tag`.

**Components** (`@sverg84/kkds-react`)

- `AllergenBadge`:
  - Now an outline badge with full-contrast text, a decorative warning icon and a description tooltip.
  - Takes `tag`; `label` is still accepted but deprecated.
- New `DietaryBadge`: an outline badge with a leaf icon for diet and free-from labels.
- New `AllergenList`, which renders a named group of allergen badges:
  - `variant="section"` renders `<section aria-labelledby>` with a heading. Use `headingLevel` to set its level.
  - `variant="inline"` renders a `<ul>` named by `title`.
  - It removes duplicates in any casing and supports `emptyText`.
- `RecipeCard`:
  - Renders known dietary values in `tags` with `DietaryBadge`.
  - Renders `allergens` through an inline `AllergenList`.
- `RecipeAuthor`:
  - Accepts a `null` name and shows `fallbackName` (default "Unknown cook") with a generic avatar.
  - `getInitials` is now exported.
