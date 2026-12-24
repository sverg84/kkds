# Mobile architecture

> How KKDS splits work between the web and React Native packages, now that
> `@sverg84/kkds-mobile` ships. (This page was the pre-mobile readiness
> assessment; the rules it set still hold.)

---

## Packages

| Package                      | Platform            | Contents                                                                                                                                                                                                 |
| ---------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@sverg84/kkds-common`       | Any                 | `tokens.json`, `tokens` (hex, CSS strings), `nativeTokens` (dp, ms, bezier points), motion intents, domain types and helpers, editor row helpers, theme preference types, component contracts. No React. |
| `@sverg84/kkds-common/react` | Any React renderer  | Behaviour hooks with no DOM and no React Native: `useRepeatableList`, `useServingsStepper`, `useTagSelection`, `useControllableState`, `useAnnouncement`.                                                |
| `@sverg84/kkds-web`          | Web (DOM)           | Base UI + Tailwind components, `styles.css`, RSC-safe `./server` entry.                                                                                                                                  |
| `@sverg84/kkds-mobile`       | React Native / Expo | `StyleSheet` components on `Pressable`, `TextInput`, `Modal`; `lucide-react-native` icons. Runs in Expo Go.                                                                                              |

`check-purity` enforces both kkds-common entries: the root may not import
React, React Native, Expo, Next.js or DOM APIs; `./react` may import React and
nothing else on that list.

---

## What is shared, and how

1. **Tokens.** One `tokens.json`. The web theme is generated CSS; mobile reads
   `tokens.color.light|dark` and `nativeTokens` (`radius`, `spacing`,
   `fontSize`, `lineHeight`, `fontWeight`, motion `duration`/`easing`).
2. **Behaviour.** Interactive components that have real logic (repeatable
   rows, the servings stepper, tag selection) keep it in
   `@sverg84/kkds-common/react`. The hooks return state, labels, announcements
   and a platform-neutral focus request (`{ index, target }`). Web resolves it
   with `querySelector` + `focus()`, native with input refs and
   `AccessibilityInfo.sendAccessibilityEvent`.
3. **Announcements.** Hooks return `{ text, id }`. Web renders `text` in a
   polite live region; native calls `announceForAccessibility` when `id`
   changes, so a repeated message is spoken again.
4. **Data.** Domain types, quantity parsing/scaling, ingredient grouping and
   the editor row model are plain functions in kkds-common.
5. **Contracts.** `*Contract` interfaces describe the shared fields. Each
   platform adds its own navigation (`href`/`renderLink` on web, `onPress` on
   native) and image slot (`renderImage`).

## What stays platform-specific

| Concern         | Web                                              | Native                                                                  |
| --------------- | ------------------------------------------------ | ----------------------------------------------------------------------- |
| Styling         | Tailwind classes, CSS variables, `.dark`         | `StyleSheet` from `useKkdsTheme()`                                      |
| Theme switching | `ThemeProvider` + `localStorage` + inline script | `KkdsThemeProvider` + `useColorScheme`; the app persists the preference |
| Fonts           | Google Fonts CSS                                 | `@expo-google-fonts/quicksand`, one family per weight                   |
| Icons           | `lucide-react`                                   | `lucide-react-native` (react-native-svg)                                |
| Overlays        | Base UI popups                                   | `Modal`                                                                 |
| Focus           | DOM focus                                        | `TextInput.focus()`, accessibility focus events                         |
| Navigation      | `href`, `renderLink`                             | `onPress`                                                               |
| Images          | `renderImage` (`next/image`)                     | `renderImage` (`expo-image`)                                            |
| Image input     | `ImageDropzone` (drag and drop, byte sniffing)   | `ImagePickerField` (callbacks; the app uses `expo-image-picker`)        |

## Expo Go

kkds-mobile has no Expo dependencies and no native code. Its only native peer,
`react-native-svg`, ships in Expo Go, so apps built on it can stay
Expo Go compatible and need no development build.

## Testing

| Check       | Web                                                       | Native                                                               |
| ----------- | --------------------------------------------------------- | -------------------------------------------------------------------- |
| Unit / a11y | Vitest + Testing Library + axe (jsdom)                    | Jest + React Native Testing Library (RN renderer)                    |
| Stories     | Storybook (React + Vite), axe in Chromium, light and dark | Storybook (react-native-web + Vite), axe in Chromium, light and dark |
| Contrast    | `tokens.test.ts` on the generated CSS                     | `tokens.test.ts` on the hex tokens, native pairs                     |
