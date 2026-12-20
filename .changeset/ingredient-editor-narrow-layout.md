---
"@sverg84/kkds-react": patch
---

IngredientEditor: fix the narrow (phone) layout. Below 28rem of editor width, the Note field now takes the whole line and the Optional checkbox sits on its own line under it. Before, they shared a line that left the note about 120px wide. The amount column is now 5.5rem wide, unless both the viewport and the editor are `md` wide, so the "Amount" placeholder is no longer clipped at the 16px mobile font size. The desktop layout (an `md` viewport and an editor at least 28rem wide) is unchanged, and so are all accessible names.
