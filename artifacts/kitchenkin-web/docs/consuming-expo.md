# Consuming KitchenKin Design System in Expo apps

Read `artifacts/kitchenkin-web/docs/AGENTS.md` first. The package reference is
`artifacts/kitchenkin-mobile/README.md`.

Expo apps use **`@sverg84/kkds-mobile`**: React Native components built on the
same tokens, domain helpers and behaviour hooks as `@sverg84/kkds-web`. It
runs in **Expo Go**: no Expo dependency, no native code of its own, and its
only native peer (`react-native-svg`) ships in Expo Go.

## Install

```sh
npx expo install @sverg84/kkds-mobile react-native-svg lucide-react-native @expo-google-fonts/quicksand expo-font
```

Expo is a runtime consumer, so these belong in `dependencies`.

## Set up the theme and fonts

1. Load Quicksand 400, 500, 600 and 700 with `@expo-google-fonts/quicksand`
   (`useFonts`). The family names match `QUICKSAND_FONTS`.
2. Wrap the app in `KkdsThemeProvider`. Pass `preference` and
   `onPreferenceChange`, and persist the value in the app. `"system"` follows
   the device's appearance.
3. Read colors with `useKkdsTheme()` (`theme.colors.background`, …) and sizes
   from `theme.tokens` (`nativeTokens`). Never hard-code hex values, radii or
   font sizes.

For React Navigation's own theme (headers, tab bars), build it from
`theme.colors`: `background`, `card`, `foreground`, `border`, `primaryText`.

## Use components, not copies

```tsx
import {
  RecipeCard,
  IngredientList,
  ServingsStepper,
} from "@sverg84/kkds-mobile";
```

- Props follow the web components' names. Navigation is `onPress`; there's no
  `href`, `renderLink` or `className`.
- Pass `expo-image` through `renderImage` on `RecipeImage`, `RecipeCard` and
  `ImagePickerField`.
- `ImagePickerField` doesn't pick images. Call `expo-image-picker` in its
  `onPickFromLibrary` / `onTakePhoto` callbacks and pass the result's URI back
  as `imageUri`.
- Recipe forms convert stored ingredients with `toIngredientEditorEntries` and
  back with `fromIngredientEditorEntries`, as on web.

## What not to import

- `@sverg84/kkds-web` or its `styles.css` in React Native: they're DOM and
  Tailwind.
- `react-native-reanimated` for KKDS motion: map `motion.*` with
  `motionToAnimated` (core `Animated`) instead.
- Old paths: `@sverg84/kkds-react` was renamed `@sverg84/kkds-web` at 0.9.0.
  `@workspace/kitchenkin-ds/...` and `components/native/*` never shipped.

## Verify

1. Render one primitive (`Button`) inside `KkdsThemeProvider` and run the app
   in Expo Go.
2. Typecheck the app and run its tests.
3. Switch the device to dark mode: every KKDS surface should follow.
