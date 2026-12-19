---
"@sverg84/kkds-common": patch
"@sverg84/kkds-react": patch
---

Fix accessibility issues found by the Storybook axe runs:

- Dark theme: `mutedForeground` is now `#b8997c` (was `#a8886b`), so placeholders and addon text on the dark input fill reach 5.04:1 on the page and 4.65:1 on cards (was 4.09:1 and 3.77:1).
- Dark theme: `accent` is now `#b0482a` (was `#cc5a36`), so highlighted menu, Select and Combobox items reach 4.80:1 with `accentForeground` (was 3.59:1).
- `SelectSeparator` and `ComboboxSeparator` are hidden from assistive tech, because `role="separator"` isn't allowed inside a listbox.
- The `ComboboxInput` trigger button is out of the Tab order again, as Base UI intends. It had stayed tabbable while the open popup hid it from screen readers.
- Toasts: while Base UI hides a `priority: "high"` toast or a collapsed toast's close button from assistive tech, they're out of the Tab order. F6 still moves focus into the toasts.
