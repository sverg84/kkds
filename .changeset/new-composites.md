---
"@sverg84/kkds-react": minor
"@sverg84/kkds-common": minor
---

New primitives and recipe composites covering KitchenKin's detail page and recipe form.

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
