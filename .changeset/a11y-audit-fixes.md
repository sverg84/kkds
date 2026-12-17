---
"@sverg84/kkds-react": minor
"@sverg84/kkds-common": minor
---

Accessibility fixes from the library audit.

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
