---
"@sverg84/kkds-react": patch
---

Fix accessibility bugs found by the new automated tests:

- `ServingsStepper`: the − / + buttons' `aria-controls` pointed at a missing id. The input id now comes from NumberField's root.
- `TagPicker`: the "Tags" name was announced twice, because a fieldset wrapped an already-named group. It now renders a single group, named by the legend text and described by `description`.
- `IngredientList`: checkable rows had names like "1/2 cupPecorino". The space between amount and name now survives accessible-name computation.
