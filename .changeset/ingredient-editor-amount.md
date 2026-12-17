---
"@sverg84/kkds-react": patch
---

`IngredientEditor` keeps the amount property your data uses. Previously, new rows were always created with `quantity`, even when every existing row used `amount` (KitchenKin's field name). Apps then had to convert them before validation.

- New `quantityField` prop (`"quantity"` or `"amount"`). It controls which property rows are read from, written to and created with. When it isn't set, the editor infers it from the existing rows: `amount` if any row has one, otherwise `quantity`.
- A row that arrived with the other name still shows its value. Editing that row moves the value to the list's field, so a list never mixes the two names.
- `createIngredientItem(quantityField?)` takes the field. New exports: `inferIngredientQuantityField` and the `IngredientQuantityField` type.
