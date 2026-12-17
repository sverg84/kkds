---
"@sverg84/kkds-react": minor
---

Fix five gaps found while migrating KitchenKin's Next.js app to KKDS 0.4.0.

- **`ButtonLink`** (new): a link styled with `buttonVariants`. It keeps the native link role and supports `render={<NextLink href="…" />}`. `Button` now warns in development when `render` is an `<a>` or has an `href`, because Base UI gives it `role="button"`.
- **Row editors and form libraries:** `RepeatableFieldList`, `IngredientEditor` and `StepEditor` take `getRowErrors(item, index)`. It returns field → message; the messages show under the row in a polite live region, and the matching field gets `aria-invalid` and `aria-describedby` (`row.errorProps(field)` for custom rows).
  - Rows no longer need an `id`: `getKey` is optional, and the list keeps its own stable keys. `IngredientEditorItem.id` and `StepEditorItem.id` are now optional, and the editors add new rows without an id.
  - `RepeatableFieldList` also takes `onAdd` / `onRemove` (react-hook-form `useFieldArray`'s `append` / `remove`), so `onItemsChange` is now optional.
  - Focus after add and remove is tracked by position, so it also works when the parent applies the change later.
- **Server Components:** new `@sverg84/kkds-react/server` entry with no `"use client"`. It holds the stateless components (RecipeCard, RecipeImage, RecipeMetadata, RecipeAuthor, the badges, AllergenList, IngredientList, RecipeSteps, Empty, Card, Badge, Button, ButtonLink, …), `cn`, and the `@sverg84/kkds-common` helpers, so Server Components can call helpers and pass `renderLink` / `renderImage`.
  - `Badge`, `CardTitle` and `EmptyTitle` no longer call Base UI's `useRender`, which needs `useRef`; their `render` prop works as before.
  - The main entry is unchanged and still `"use client"`.
- **`FavoriteButton showLabel`:** shows constant visible text ("Favorite", or `visibleLabel`). The state is still shown by `aria-pressed` and the outline/filled heart, and the accessible name doesn't change. Icon-only stays the default.
- **Tabs:** `TabsList` now defaults to `activateOnFocus={true}`, so arrow keys select tabs (automatic activation). Pass `activateOnFocus={false}` to restore manual activation (Enter/Space).
