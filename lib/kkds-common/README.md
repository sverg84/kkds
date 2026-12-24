# @sverg84/kkds-common

Platform-neutral tokens, types, motion semantics, domain contracts, and shared behaviour hooks for the **KitchenKin Design System**.

The root entry has **zero framework dependencies**: no React, no React Native, no DOM, no CSS. It is pure TypeScript and compiles to ES2022. The `./react` entry adds React hooks that are just as platform-neutral (no DOM, no React Native); React is an optional peer dependency used only by that entry.

---

## What lives here

| Module              | Contents                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens`            | Color (hex), typography, spacing, radius, and motion tokens — one source of truth for every platform                                                    |
| `nativeTokens`      | The same sizes and timings as numbers for React Native: radius/spacing/font sizes in dp, durations in ms, easing as bezier points                       |
| Editor rows         | `toIngredientEditorEntries`, `fromIngredientEditorEntries`, labels and announcements for ingredient and step editors                                    |
| Theme preference    | `ThemePreference`, `ResolvedTheme`, `isThemePreference`                                                                                                 |
| `./react`           | `useRepeatableList`, `useServingsStepper`, `useTagSelection`, `useControllableState`, `useAnnouncement` — behaviour the web and native components share |
| `motion`            | Semantic motion intents (`overlay.enter`, `feedback.fast`, etc.) composed from token primitives                                                         |
| Domain types        | `RecipeSummary`, `RecipeDetail`, `AllergenTag` (contains), `DietaryTag` (suitable for / free from), `RecipeCategory`, etc.                              |
| Component contracts | Platform-neutral prop interfaces that web and mobile implementations extend                                                                             |

## What does NOT live here

- Web components → `@sverg84/kkds-web`
- CSS / Tailwind styles → `@sverg84/kkds-web/styles.css`
- React Native components → `@sverg84/kkds-mobile`

---

## Usage

```ts
// Platform-neutral tokens
import { tokens, motion } from '@sverg84/kkds-common';

// Semantic motion
import { motion } from '@sverg84/kkds-common';
// Web (Framer Motion)
<motion.div transition={{ duration: motion.overlay.enter.duration / 1000, ease: motion.overlay.enter.ease }} />

// React Native (core Animated, via kkds-mobile)
Animated.timing(value, { toValue: 1, ...motionToAnimated(motion.overlay.enter), useNativeDriver: true })

// Domain types
import type { RecipeSummary, AllergenTag } from '@sverg84/kkds-common';

// Raw token JSON (e.g. for Expo StyleSheet or React Native StyleSheet)
import tokens from '@sverg84/kkds-common/tokens.json';
```

---

## Token generation

`tokens.json` in this package is the **single source of truth** for the entire design system.

```bash
# Regenerate src/generated/tokens.ts from tokens.json
pnpm tokens

# When working in kkds-web, run from there instead — it regenerates both
# kkds-common's TS output and kkds-web's CSS theme in one step:
cd ../../artifacts/kitchenkin-web && pnpm tokens
```

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     @sverg84/kkds-common                     │
│  tokens · nativeTokens · motion · domain types · contracts   │
│        pure TypeScript, no DOM          ./react: hooks       │
└───────────────────┬──────────────────────────┬───────────────┘
                    │                          │
        ┌───────────▼──────────┐   ┌───────────▼───────────┐
        │  @sverg84/kkds-web   │   │ @sverg84/kkds-mobile  │
        │  React / web         │   │ React Native / Expo   │
        │  Base UI, CSS        │   │ StyleSheet, Expo Go   │
        └──────────────────────┘   └───────────────────────┘
```

See `artifacts/kitchenkin-web/docs/architecture.md` for the full architecture guide.

---

## Releasing

This package is published to npm via [Changesets](https://github.com/changesets/changesets).

1. In a feature branch, run `pnpm changeset`, select `@sverg84/kkds-common`, choose a bump type, and commit the generated file under `.changeset/`.
2. Merge the feature PR to `main`. CI opens or updates a **Version Packages** PR.
3. Merge the Version Packages PR to publish. Feature merges alone do not publish.

See [`.changeset/README.md`](../../.changeset/README.md) for setup notes (trusted publishing, Actions permissions).
