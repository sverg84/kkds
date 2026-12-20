# Migrating Expo UI to KitchenKin Design System

Read `artifacts/kitchenkin-web/docs/consuming-expo.md` first. Use this guide
when an Expo app, a fresh scaffold included, has its own theme, hooks, fonts or
product-agnostic components.

## Replace the template theme

Grep the app for local palettes and theme hooks: `constants/theme`,
`Colors`, `useThemeColor`, `ThemedText`, `ThemedView`, and hard-coded hex
values.

- Wrap the app in `KkdsThemeProvider` and read colors with `useKkdsTheme()`.
- Replace `ThemedText` with `Text` / `Heading`, and `ThemedView` with a `View`
  on `theme.colors.background` (or `Card`).
- Delete the local tables once nothing imports them.

## Replace product-agnostic UI

- Buttons, inputs, checkboxes, switches, tabs, dialogs, selects, badges,
  skeletons, spinners and empty states come from `@sverg84/kkds-mobile`.
- Recipe UI (cards, metadata, ingredient lists, steps, editors, the favorite
  toggle, the servings stepper) comes from `@sverg84/kkds-mobile` too. Keep only
  app-specific compositions (screens, navigation, data fetching) in the app.
- Keep platform integrations in the app: `expo-image`, `expo-image-picker`,
  storage, fonts. Pass them to KKDS through `renderImage` and callbacks.

## Clean up and verify

- Depend on `@sverg84/kkds-mobile` (it brings `@sverg84/kkds-common`).
- Remove dependencies that only the deleted template code used.
- Grep for `@sverg84/kkds-react`, `@sverg84/kkds-web` and
  `@workspace/kitchenkin-ds` in the app: none belongs in React Native code.
- Run the app in Expo Go in light and dark, typecheck it, and run its tests.

The migration is complete when the app reads every color, size and font from
KKDS, and its own components are product compositions only.
