# @sverg84/kkds-mobile

React Native components for [KitchenKin](https://github.com/sverg84/kitchenkin), the mobile half of KKDS. They share tokens, domain helpers and behaviour hooks with [`@sverg84/kkds-web`](../kitchenkin-web), through [`@sverg84/kkds-common`](../../lib/kkds-common).

**Runs in Expo Go.** The package has no Expo dependency and no native code of its own. Its one native peer, `react-native-svg` (for `lucide-react-native` icons), ships in Expo Go. Images, image picking, fonts and storage are passed in by the app.

## Install

```sh
npx expo install @sverg84/kkds-mobile react-native-svg lucide-react-native @expo-google-fonts/quicksand expo-font
```

| Peer                                | Why                           |
| ----------------------------------- | ----------------------------- |
| `react` ≥ 19, `react-native` ≥ 0.81 | Expo SDK 54+                  |
| `react-native-svg` ≥ 15             | Icons. In Expo Go.            |
| `lucide-react-native` ≥ 1           | The same icon set as kkds-web |

## Set up

```tsx
import {
  useFonts,
  Quicksand_400Regular,
  Quicksand_500Medium,
  Quicksand_600SemiBold,
  Quicksand_700Bold,
} from "@expo-google-fonts/quicksand";
import { KkdsThemeProvider, type ThemePreference } from "@sverg84/kkds-mobile";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });
  const [preference, setPreference] = usePersistedPreference(); // your storage
  if (!fontsLoaded) return null;

  return (
    <KkdsThemeProvider
      preference={preference}
      onPreferenceChange={setPreference}
    >
      <Stack />
    </KkdsThemeProvider>
  );
}
```

`"system"` follows the device's appearance. The provider doesn't persist the preference: store it yourself (AsyncStorage, SecureStore, …).

## Use

```tsx
import { FavoriteButton, RecipeCard } from "@sverg84/kkds-mobile";
import { Image } from "expo-image";

<RecipeCard
  title={recipe.title}
  imageUrl={recipe.imageUrl}
  tags={recipe.tags}
  allergens={recipe.allergens}
  prepMinutes={recipe.prepTime}
  cookMinutes={recipe.cookTime}
  onPress={() => router.push(`/recipe/${recipe.id}`)}
  action={
    <FavoriteButton
      recipeTitle={recipe.title}
      pressed={recipe.isFavorited}
      onPressedChange={save}
    />
  }
  renderImage={(p) => (
    <Image
      source={p.uri}
      style={p.style}
      contentFit="cover"
      accessibilityLabel={p.alt}
      onError={p.onError}
    />
  )}
/>;
```

Props follow the web components' names. Navigation is `onPress`, not `href`, and images go through `renderImage`.

## What's in it

| Layer            | Components                                                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Theme            | `KkdsThemeProvider`, `useKkdsTheme`, `useThemedStyles`, `motionToAnimated`                                                                                                                                                                                                                                                                                             |
| Primitives       | `Text`, `Heading`, `Icon`, `Button`, `Card`, `Badge`, `Separator`, `Spinner`, `Skeleton`, `Empty`, `Alert`, `Input`, `Textarea`, `Field`, `TextField`, `Checkbox`, `Switch`, `Tabs`, `Dialog`, `AlertDialog`, `Select`, `Avatar`                                                                                                                                       |
| KitchenKin       | `RecipeCard`, `RecipeCardSkeleton`, `RecipeImage`, `RecipeMetadata`, `RecipeAuthor`, `CategoryBadge`, `AllergenBadge`, `DietaryBadge`, `AllergenList`, `SectionHeading`, `IngredientList`, `RecipeSteps`, `FavoriteButton`, `ServingsStepper`, `TagPicker`, `LoadMore`, `RecipeSearchBar`, `RepeatableFieldList`, `IngredientEditor`, `StepEditor`, `ImagePickerField` |
| From kkds-common | `tokens`, `nativeTokens`, `motion`, domain types and helpers, editor row helpers (`toIngredientEditorEntries`, …)                                                                                                                                                                                                                                                      |

## Shared with the web package

- **Tokens:** colors are `tokens.color.light|dark`. Sizes, durations and easings come from `nativeTokens` (dp, ms, bezier points), generated from the same `tokens.json`.
- **Behaviour:** `useRepeatableList`, `useServingsStepper`, `useTagSelection` and `useControllableState` live in `@sverg84/kkds-common/react`. Both packages render them, so labels, announcements ("Ingredient 2 removed. 3 ingredients.") and focus rules are identical.
- **Data:** ingredient and step editor rows use the same model, so a form can convert stored recipes the same way on both platforms.

## Accessibility

- Every control sets `role` and `aria-*` state (`aria-checked`, `aria-selected`, `aria-disabled`, `aria-busy`). Touch targets are at least 44pt.
- Changes the web package announces through live regions (row added, servings changed, favorite saved) are announced with `AccessibilityInfo.announceForAccessibility`.
- Editors move focus like the web: Add focuses the new row's first field, and Move keeps screen reader focus on the moved row's button.
- Text and surface pairs meet WCAG AA in light and dark (`test/tokens.test.ts`).

## Develop

```sh
pnpm --filter @sverg84/kkds-mobile run test          # Jest on React Native's renderer
pnpm --filter @sverg84/kkds-mobile run storybook     # react-native-web, port 6007
pnpm --filter @sverg84/kkds-mobile run test:stories  # every story in Chromium + axe, light and dark
```

Unit tests use React Native's own renderer (Jest, `@testing-library/react-native`). Stories render through react-native-web, where axe also checks color contrast. In Storybook, icons are drawn by `lucide-react`, which has the same icons and props, because react-native-svg's web build doesn't bundle with react-native-web.

## License

MIT
