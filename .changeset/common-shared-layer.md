---
"@sverg84/kkds-common": minor
"@sverg84/kkds-web": minor
---

Shared layer for more than one platform.

- **`@sverg84/kkds-common`**: `nativeTokens` (sizes in dp, durations in ms, bezier easings), a type scale in `tokens.json`, the ingredient and step editor row helpers, theme preference types, and a new `@sverg84/kkds-common/react` entry with behaviour hooks (`useRepeatableList`, `useServingsStepper`, `useTagSelection`, `useControllableState`, `useAnnouncement`). React is an optional peer dependency, needed only for `./react`.
- **`@sverg84/kkds-web`**: RepeatableFieldList, IngredientEditor, StepEditor, TagPicker and ServingsStepper now run on the shared hooks; their markup and behaviour are unchanged. The published `tokens.json` is now generated from kkds-common's (it had fallen behind on several colors).
