# @sverg84/kkds-web

## 0.9.0

### Minor Changes

- a437ab5: Shared layer for more than one platform.

  - **`@sverg84/kkds-common`**: `nativeTokens` (sizes in dp, durations in ms, bezier easings), a type scale in `tokens.json`, the ingredient and step editor row helpers, theme preference types, and a new `@sverg84/kkds-common/react` entry with behaviour hooks (`useRepeatableList`, `useServingsStepper`, `useTagSelection`, `useControllableState`, `useAnnouncement`). React is an optional peer dependency, needed only for `./react`.
  - **`@sverg84/kkds-web`**: RepeatableFieldList, IngredientEditor, StepEditor, TagPicker and ServingsStepper now run on the shared hooks; their markup and behaviour are unchanged. The published `tokens.json` is now generated from kkds-common's (it had fallen behind on several colors).

- 704b14d: `@sverg84/kkds-react` is now **`@sverg84/kkds-web`**. Entry points and subpaths are unchanged: replace the package name in imports and `package.json`. `@sverg84/kkds-react` stays at 0.8.1 and will be deprecated.

### Patch Changes

- Updated dependencies [a437ab5]
- Updated dependencies [704b14d]
  - @sverg84/kkds-common@0.9.0

This package was published as `@sverg84/kkds-react` up to 0.8.1. The entries below that version are from that name.

## 0.8.1

### Patch Changes

- 84dbca5: IngredientEditor: fix the narrow (phone) layout. Below 28rem of editor width, the Note field now takes the whole line and the Optional checkbox sits on its own line under it. Before, they shared a line that left the note about 120px wide. The amount column is now 5.5rem wide, unless both the viewport and the editor are `md` wide, so the "Amount" placeholder is no longer clipped at the 16px mobile font size. The desktop layout (an `md` viewport and an editor at least 28rem wide) is unchanged, and so are all accessible names.
  - @sverg84/kkds-common@0.8.1

## 0.8.0

### Minor Changes

- e95ce49: Recipes can now hold ingredient sections, notes, optional ingredients, ranges, whole-minute times and a yield, and the row editors can reorder rows.

  **`@sverg84/kkds-common`**
  - `RecipeIngredient` gains `section` (a group heading such as "For the sauce") and `optional`.
  - `parseQuantityRange()` reads ranges such as `"2-3"`, `"2–3"` and `"1/2 to 1"`. `scaleQuantity()` now scales a range at both ends (`"2-3"` × 2 → `"4-6"`).
  - `groupIngredients()` groups consecutive rows that share a `section`.
  - `formatDuration(75)` → `"1 hr 15 min"` and `toIsoDuration(75)` → `"PT1H15M"`.

  **`@sverg84/kkds-react`**
  - `RepeatableFieldList`:
    - `reorderable` adds Move up / Move down buttons, named like the Remove button ("Move ingredient 3 up: flour"). After a move, focus stays on the moved row's button and the new position is announced. At the ends of the list the buttons stay focusable but are disabled.
    - `addOptions` gives the list several Add buttons, one per kind of row.
    - `getItemLabel`, `describePosition`, `describeCount`, `canRemoveItem` and `getRowClassName` support lists that mix kinds of rows.
  - `IngredientEditor`:
    - `sections` adds an "Add section" button and heading rows (`{ kind: "section", title }`). Sections and ingredients are numbered separately ("Title, section 1", "Amount, ingredient 3"), and `minItems` counts ingredients only. The component is now generic over its row type: lists typed `IngredientEditorItem[]` work as before, and `sections` needs rows typed `IngredientEditorEntry[]`.
    - `toIngredientEditorEntries()` and `fromIngredientEditorEntries()` convert between stored rows (each with a `section`) and editor rows. `findEmptyIngredientSections()` finds headings with no ingredients under them.
    - `withNote` adds a Note field and `withOptional` an "Optional" checkbox to each ingredient. `reorderable` adds Move buttons.
    - When the editor is under 28rem wide (phones), the name field gets its own line under amount and unit, and placeholders replace the column headings.
  - `StepEditor`: `reorderable` adds Move buttons.
  - `IngredientList` groups rows by `section` under real headings, one level below `headingLevel`. Ungrouped rows come first. Optional ingredients show "(optional)".
  - `RecipeMetadata` and `RecipeCard` take `prepMinutes` / `cookMinutes`, formatted as "1 hr 15 min" with a matching `<time dateTime>`. These take precedence over the string props, and `0` hides the item. `RecipeMetadata` also takes `yieldLabel` ("Makes 24 cookies").

### Patch Changes

- Updated dependencies [e95ce49]
  - @sverg84/kkds-common@0.8.0

## 0.7.0

### Minor Changes

- 46efd1d: `ImageDropzone` now checks a chosen or dropped file's contents, not just its name. A browser derives a file's MIME type from its extension, so a text file renamed to `pasta.png` used to pass `accept=".png"` (or `image/*`). The dropzone now reads the file's first bytes and refuses it, with the usual "isn't a supported image type" error, unless they are an image format that `accept` allows. An extension rule needs both the extension and matching contents. Recognised formats are JPEG, PNG, GIF, WebP, AVIF, HEIC/HEIF and BMP. Anything else is refused, including SVG under the default `image/*`. The size limit is checked first, so oversized files aren't read. This is a convenience for users, not a security boundary: servers must still validate uploads.

### Patch Changes

- 9207128: Fix accessibility issues found by the Storybook axe runs:

  - Dark theme: `mutedForeground` is now `#b8997c` (was `#a8886b`), so placeholders and addon text on the dark input fill reach 5.04:1 on the page and 4.65:1 on cards (was 4.09:1 and 3.77:1).
  - Dark theme: `accent` is now `#b0482a` (was `#cc5a36`), so highlighted menu, Select and Combobox items reach 4.80:1 with `accentForeground` (was 3.59:1).
  - `SelectSeparator` and `ComboboxSeparator` are hidden from assistive tech, because `role="separator"` isn't allowed inside a listbox.
  - The `ComboboxInput` trigger button is out of the Tab order again, as Base UI intends. It had stayed tabbable while the open popup hid it from screen readers.
  - Toasts: while Base UI hides a `priority: "high"` toast or a collapsed toast's close button from assistive tech, they're out of the Tab order. F6 still moves focus into the toasts.

- Updated dependencies [9207128]
  - @sverg84/kkds-common@0.7.0

## 0.6.1

### Patch Changes

- 3cc0694: `RecipeCardSkeleton` now matches `RecipeCard`'s height, so a list no longer jumps when recipes load. Each placeholder sits in the line box of the text it stands in for (title 28px, badges 22px, description 2 × 20px, metadata 20px), and the header includes the allergen badge row. At 1280px a card was 455px against the real card's 501px; it's now 501px, and it matches at 375px (469) and 768px (476) as well.
  - @sverg84/kkds-common@0.6.1

## 0.6.0

### Minor Changes

- f44cd64: Add dark mode switching: `ThemeProvider`, `useTheme`, `ThemeToggle` (a Light / Dark / System menu) and `ThemeScript`, a Server Component that applies the stored theme before first paint. The preference is kept in `localStorage`, `system` follows `prefers-color-scheme` live, and changes sync across tabs. `ThemeScript`, `ThemeProvider` and `ThemeToggle` can all be imported from `@sverg84/kkds-react/server` in a root layout. The new `@sverg84/kkds-react/theme-script` entry exports `getThemeScript()` with no imports, for inlining into static HTML at build time.

  Both themes now set `color-scheme`, so scrollbars and native form controls match the palette.

  Removes the unused `next-themes` dependency.

### Patch Changes

- @sverg84/kkds-common@0.6.0

## 0.5.1

### Patch Changes

- 95aaefb: `IngredientEditor` keeps the amount property your data uses. Previously, new rows were always created with `quantity`, even when every existing row used `amount` (KitchenKin's field name). Apps then had to convert them before validation.

  - New `quantityField` prop (`"quantity"` or `"amount"`). It controls which property rows are read from, written to and created with. When it isn't set, the editor infers it from the existing rows: `amount` if any row has one, otherwise `quantity`.
  - A row that arrived with the other name still shows its value. Editing that row moves the value to the list's field, so a list never mixes the two names.
  - `createIngredientItem(quantityField?)` takes the field. New exports: `inferIngredientQuantityField` and the `IngredientQuantityField` type.
  - @sverg84/kkds-common@0.5.1

## 0.5.0

### Minor Changes

- 4a410ae: Fix five gaps found while migrating KitchenKin's Next.js app to KKDS 0.4.0.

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

### Patch Changes

- @sverg84/kkds-common@0.5.0

## 0.4.0

### Minor Changes

- 710702b: Accessibility fixes from the library audit.

  **Tokens**

  - Light `destructive` is darker (`#c8000a`), so destructive buttons and text now meet WCAG AA.
  - New `destructiveText` and `primaryText` tokens, exposed as `text-destructive-text` and `text-primary-text`.
    - FieldError, destructive dropdown items and the Button `link` variant use them.
    - The Button `link` variant is now always underlined.
  - `input` is now a ≥3:1 boundary colour in light and dark mode, so form controls meet WCAG 1.4.11.
  - Outline badges reuse the `input` colour for their edge.
  - Added a `forced-colors` block that restores focus outlines and Switch/Toggle state in high-contrast mode.

  **Primitives**

  - `Spinner`:
    - Now renders a `role="status"` wrapper with visually hidden label text around an `aria-hidden` icon.
    - New `decorative` prop for use inside controls.
  - `Button`:
    - New `loading` and `loadingText` props.
    - While loading, the button shows a decorative spinner and sets `aria-busy`. It also blocks activation but stays focusable.
  - `Field`:
    - New `FieldControl` slot and `useFieldControlProps` hook, so label `htmlFor`, `aria-describedby` and `aria-invalid` are wired automatically.
    - New `invalid` prop.
    - No longer adds an unnamed `role="group"`.
  - `FieldError`:
    - Now a polite live region instead of `role="alert"`.
    - Inside a `Field` it stays mounted while empty.
  - `InputGroup`: drops unnamed `role="group"` from addons. The root keeps `role="group"` only when it is named.
  - `CardTitle` and `EmptyTitle` accept `render` (for example `render={<h2 />}`), so they can be real headings.
  - `Badge` no longer shows focus-ring styles, because it is not interactive.
  - `Separator` and the `ScrollArea` scrollbar now get their orientation styles.
    - Added `data-horizontal` and `data-vertical` variants that map to Base UI's `data-orientation`.
    - Before this, a horizontal Separator rendered 0px tall, or 10px tall inside `FieldSeparator`.

  **Composites**

  - `RecipeImage`:
    - Uses an inline brand placeholder instead of fetching `placeholder.pics`.
    - Without a photo it is named `"No photo: {alt}"`, or hidden when `alt` is empty.
    - New `placeholderLabel` prop.
  - `RecipeCard`:
    - The photo is decorative.
    - New `headingLevel` prop (default `3`) and `allergens` prop.
    - The link uses one naming strategy. `RecipeCardLinkRenderProps` no longer includes `aria-label`.
  - `RecipeCardSkeleton`:
    - Now a `role="status"` region with sr-only `label` text and `aria-hidden` shapes.
    - Replaces the prohibited `aria-label` on a div.
  - `RecipeMetadata`:
    - Renders a `<dl>` with distinct prep and cook icons.
    - Shows `servings={0}`.
    - New optional `prepDateTime` and `cookDateTime` props, rendered as `<time dateTime>`.
  - `RecipeSearchBar`:
    - Escape clears.
    - `onSubmit` renders a `role="search"` form.
    - `statusMessage` is announced through a built-in polite live region.
  - `CategoryBadge` uses `categoryLabel`.
    - `formatTagLabel` now handles upper-case and camelCase tags: `"GLUTEN_FREE"` becomes "Gluten Free" and `"OnePot"` becomes "One Pot".
    - `categoryLabel` and `allergenLabel` split camelCase too.

- a6e71bb: Align the allergen and recipe domain model with KitchenKin's data.

  **Allergens and dietary tags are now separate concepts** (`@sverg84/kkds-common`)

  - `AllergenTag` and `ALLERGEN_META` now describe what a recipe _contains_: `DAIRY`, `EGGS`, `FISH`, `GLUTEN`, `PEANUTS`, `SESAME`, `SHELLFISH`, `SOY`, `TREE_NUTS`, `WHEAT`.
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

- 864dad0: New primitives and recipe composites covering KitchenKin's detail page and recipe form.

  **New primitives**

  - `Checkbox`: the box border meets 3:1 contrast, the checked state adds a check mark, and the hit area is extended for touch.
  - `ToggleGroup` and `ToggleGroupItem`: a single tab stop with arrow-key movement.
  - `Alert`, `AlertTitle` and `AlertDescription`, with an explicit `live` prop: `off`, `polite` or `assertive`.
  - `ToastProvider`, `useToast` and `createToastManager`, on Base UI Toast:
    - Toasts are announced politely by default, or assertively with `priority: "high"`.
    - Timers pause while a toast is hovered or focused, and every toast has a labelled Dismiss button.
  - `VisuallyHidden`.

  **New composites**

  - `IngredientList`:
    - Scales quantities for servings (`scale`).
    - Optional checkable cooking mode.
    - Section heading (`title`).
  - `RecipeSteps`:
    - Renders an ordered list and accepts `RecipeStep` objects or plain strings.
    - Number badges are decorative; tips are plain paragraphs, not landmarks.
  - `FavoriteButton`:
    - Optimistic toggle with a constant accessible name plus `aria-pressed`.
    - Filled versus outline heart, so state doesn't rely on colour.
    - Saved, removed and failed outcomes are announced.
  - `ServingsStepper`:
    - Base UI NumberField with labelled − / + buttons.
    - Announces the new value after a button press.
  - `TagPicker`: toggle chips in a fieldset; selected chips show a check mark. Supports a `name` for native form submission.
  - `LoadMore`: a keyboard-reachable continuation button with optional `autoLoad` (infinite scroll) and a polite `statusMessage`.
  - `RepeatableFieldList`, `IngredientEditor` and `StepEditor`: add/remove row editors.
    - Every input is labelled per row, and Remove buttons name the row they remove.
    - Focus moves to the new row or the neighbouring row, and changes are announced.
    - Helpers: `createRowId`, `createIngredientItem`, `toStepEditorItems`.
  - `ImageDropzone`:
    - A real, focusable file input inside a visible label, with drag-and-drop as an enhancement.
    - Preview, type and size validation, an announced file name and errors, and Remove returns focus.
  - `RecipeAuthor`:
    - New `href` and `renderLink` props.
    - The avatar is now decorative, so the initials aren't read along with the name.

  **kkds-common**

  - `parseQuantity`, `formatQuantity` and `scaleQuantity`: `"1/2"` × 3 becomes "1 1/2".
  - Contracts for the new composites.

### Patch Changes

- dec2424: Fix accessibility bugs found by the new automated tests:

  - `ServingsStepper`: the − / + buttons' `aria-controls` pointed at a missing id. The input id now comes from NumberField's root.
  - `TagPicker`: the "Tags" name was announced twice, because a fieldset wrapped an already-named group. It now renders a single group, named by the legend text and described by `description`.
  - `IngredientList`: checkable rows had names like "1/2 cupPecorino". The space between amount and name now survives accessible-name computation.

- Updated dependencies [710702b]
- Updated dependencies [a6e71bb]
- Updated dependencies [864dad0]
  - @sverg84/kkds-common@0.4.0

## 0.3.2

### Patch Changes

- 7fdea5c: Ship the MIT LICENSE file inside both npm packages. Earlier versions declared `"license": "MIT"` but the published tarballs held no LICENSE file. No code changes.
- Updated dependencies [7fdea5c]
  - @sverg84/kkds-common@0.3.2

## 0.3.1

### Patch Changes

- df3cf0d: Documentation-only release. The `@sverg84/kkds-react` README now describes the package as pre-1.0 (no longer "Pre-release 0.1.0"), lists React 19 as the peer dependency, and names Base UI instead of Radix as the primitive layer. The repository also gains an MIT LICENSE file, matching the `license` field both packages already declare. No code changes.
- Updated dependencies [df3cf0d]
  - @sverg84/kkds-common@0.3.1

## 0.3.0

### Minor Changes

- 5d8e2b8: Improve accessibility before broader adoption: restore RecipeSearchBar clear focus, name Combobox icon controls, raise light-theme contrast for primary/muted/ring tokens, align focus rings, and honor prefers-reduced-motion.

### Patch Changes

- Updated dependencies [5d8e2b8]
  - @sverg84/kkds-common@0.3.0

## 0.2.2

### Patch Changes

- 9e1a6f6: Remove the unused in-package Vite preview SPA; the package is library-only and docs live in kkds-site.
- Updated dependencies [9e1a6f6]
  - @sverg84/kkds-common@0.2.2

## 0.2.1

### Patch Changes

- d16e1b4: Align package README and barrel docs with the public API after stabilization: correct hook naming (`useIsMobile`), remove inaccurate API claims, and clarify FavoriteButton as a composition pattern rather than an export.
- Updated dependencies [d16e1b4]
  - @sverg84/kkds-common@0.2.1

## 0.2.0

### Minor Changes

- c3317ac: Stabilize the pre-adoption KKDS public API.

  - Export the Combobox component family.
  - Add Spinner size and accessible label APIs.
  - Standardize RecipeAuthor sizing and RecipeSearchBar value-change naming.
  - Rename the shared recipe tag formatter.
  - Require explicit RecipeImage alt text.
  - Align shared component contracts with the current React APIs.

### Patch Changes

- Updated dependencies [c3317ac]
  - @sverg84/kkds-common@0.2.0
