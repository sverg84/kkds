---
"@sverg84/kkds-common": minor
"@sverg84/kkds-react": minor
---

Recipes can now hold ingredient sections, notes, optional ingredients, ranges, whole-minute times and a yield, and the row editors can reorder rows.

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
