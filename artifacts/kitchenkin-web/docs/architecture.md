# KitchenKin Design System — Architecture

> **Design Principles · Architecture · Package Responsibilities · Mobile · Shared vs Platform-Specific**

---

## Design Principles

### 1. Shared language, platform-specific implementation

The KitchenKin design language — colour, typography, spacing, motion rhythm, component concepts — is defined once and shared across platforms. How those concepts are rendered is each platform's responsibility.

### 2. One source of truth

`lib/kkds-common/tokens.json` (DTCG-format) is the single authority for every design decision. Build scripts generate platform-appropriate outputs from it: CSS custom properties for the web, a portable TypeScript object for mobile.

### 3. Avoid premature abstraction

Cross-platform APIs are introduced only when a second platform is ready to consume them. Abstractions added speculatively tend to calcify and constrain both platforms. When in doubt, keep the web implementation concrete and document the concept.

### 4. Explicit platform boundaries

Browser-specific APIs (`HTMLElement`, `MouseEvent`, `href`, CSS class strings) stay in kkds-web. Native APIs (`StyleSheet`, `Pressable`, `Animated`) stay in kkds-mobile. `kkds-common` accepts neither; its `./react` entry may use React, but no DOM or React Native.

### 5. The web experience comes first

Mobile support is enabled, not forced. The quality of the web implementation is never compromised to satisfy an abstract cross-platform ideal.

---

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                         lib/kkds-common                                      │
│                      @sverg84/kkds-common                                    │
│                                                                              │
│  tokens.json ──► src/generated/tokens.ts                                    │
│                  (colors · typography · spacing · radius · motion)           │
│                                                                              │
│  src/motion.ts          — semantic motion intents                            │
│  src/types/allergens.ts — AllergenTag, DietaryTag, ALLERGEN/DIETARY_META    │
│  src/types/recipe.ts    — RecipeSummary, RecipeDetail, RecipeAuthor, …       │
│  src/types/components.ts— platform-neutral component contracts               │
│                                                                              │
│  Pure TypeScript · lib: ["es2022"] · zero framework dependencies             │
└────────────────────────┬─────────────────────────────────────────────────────┘
                         │ workspace:*
             ┌───────────▼──────────────┐
             │   artifacts/kitchenkin-web │
             │   @sverg84/kkds-web     │
             │                          │
             │  React components         │
             │  Base UI primitives       │
             │  CSS / Tailwind v4        │
             │  shadcn/ui curated subset │
             │  lucide-react icons       │
             │  next-themes              │
             │                          │
             │  Exports (dist/):         │
             │    .         → all        │
             │    ./tokens  → token obj  │
             │    ./tokens.json          │
             │    ./styles.css           │
             └──────────┬───────────────┘
                        │ workspace:*
             ┌──────────▼───────────────┐
             │   artifacts/kkds-site     │
             │   KitchenKin DS docs site │
             │   (deployed, static)      │
             └──────────────────────────┘

             ┌─────────────────────────────────────────────┐
             │       artifacts/kitchenkin-mobile             │
             │       @sverg84/kkds-mobile                    │
             │                                              │
             │  React Native components (StyleSheet)        │
             │  core Animated motion (motionToAnimated)     │
             │  lucide-react-native icons                   │
             │  runs in Expo Go                             │
             │                                              │
             │  consumes kkds-common and kkds-common/react  │
             └─────────────────────────────────────────────┘

             ┌─────────────────────────────────────────────┐
             │  KitchenKin web (Next.js) → kkds-web         │
             │  KitchenKin mobile (Expo) → kkds-mobile      │
             └─────────────────────────────────────────────┘
```

---

## Package Responsibilities

### `@sverg84/kkds-common` (`lib/kkds-common/`)

| What                                     | Where                                 |
| ---------------------------------------- | ------------------------------------- |
| Token source of truth                    | `tokens.json` (DTCG)                  |
| Portable token object                    | `src/generated/tokens.ts` (generated) |
| Semantic motion tokens                   | `src/motion.ts`                       |
| Allergen + dietary domain model          | `src/types/allergens.ts`              |
| Recipe domain model                      | `src/types/recipe.ts`                 |
| Component contracts                      | `src/types/components.ts`             |
| Native token numbers (`nativeTokens`)    | `src/generated/tokens.ts` (generated) |
| Editor row model, theme preference       | `src/editors.ts`, `src/theme.ts`      |
| Shared behaviour hooks (`./react` entry) | `src/react/`                          |

**Must never contain:** React, React Native, DOM types, CSS, Radix, Framer Motion, Reanimated, Next.js. The exception is `src/react/`, the `./react` entry, which may import React (an optional peer dependency) and nothing else on that list.

**TypeScript config:** `lib: ["es2022"]` — no DOM lib. Any import that requires `lib: ["dom"]` belongs in a platform package.

---

### `@sverg84/kkds-web` (`artifacts/kitchenkin-web/`)

| What                           | Where                                        |
| ------------------------------ | -------------------------------------------- |
| Web CSS theme                  | `src/index.css` (generated from tokens.json) |
| React components               | `src/components/ui/` (Layer 1 — shadcn/ui)   |
| KKDS custom primitives         | `src/components/ui/` (Layer 2)               |
| KitchenKin semantic components | `src/components/kkds/` (Layer 3)             |
| Hooks                          | `src/hooks/` (`useIsMobile`)                 |
| Utilities                      | `src/lib/` (`cn`)                            |

**Depends on:** `@sverg84/kkds-common` (re-exports motion, domain types, contracts).

**Does not own:** the documentation browser / living style guide. That is
`@workspace/kkds-site` (`artifacts/kkds-site/`), which consumes this package.

---

### `@workspace/kkds-site` (`artifacts/kkds-site/`)

Standalone docs and preview application. Owns `src/preview/` (registry,
foundations, demos, pattern pages). Depends on `@sverg84/kkds-web` via
`workspace:*`. Does not publish design-system components.

---

### `@sverg84/kkds-mobile` (`artifacts/kitchenkin-mobile/`)

React Native components for Expo, on `@sverg84/kkds-common` and its `./react`
hooks. No Expo dependency and no native code of its own, so consumers can stay
in Expo Go. See `artifacts/kitchenkin-mobile/README.md` and
`docs/mobile-readiness.md`.

---

## How tokens, components, documentation, and governance flow

```
tokens.json (edit here) ──► build-tokens.mjs
                                    │
                   ┌────────────────┼────────────────┐
                   ▼                ▼                ▼
         kkds-common/              src/             public/
         generated/tokens.ts   index.css          favicon.svg
           (all platforms)     (web only)         (web only)

Component concept (e.g. RecipeCard)
  └─► kkds-common: RecipeCardContract (data + intent)
  └─► kkds-web:    <RecipeCard> React component
  └─► kkds-mobile: <RecipeCard> React Native component
  └─► docs site:   demo + contract documentation

Governance:
  - All token changes start in lib/kkds-common/tokens.json
  - Run `pnpm tokens` from artifacts/kitchenkin-web to regenerate everything
  - New component contracts go in lib/kkds-common/src/types/components.ts first
  - Web implementation follows in artifacts/kitchenkin-web/src/components/kkds/
```

---

## Shared vs Platform-Specific

| Concept                                          | Shared in kkds-common | Web only | Mobile only |
| ------------------------------------------------ | --------------------- | -------- | ----------- |
| Color tokens (hex)                               | ✓                     |          |             |
| Color tokens (CSS HSL vars)                      |                       | ✓        |             |
| Typography tokens                                | ✓                     |          |             |
| Spacing / radius tokens                          | ✓                     |          |             |
| Motion duration + easing                         | ✓                     |          |             |
| Semantic motion intents                          | ✓                     |          |             |
| Framer Motion variants                           |                       | ✓        |             |
| `Animated.timing` via `motionToAnimated`         |                       |          | ✓           |
| Domain types (recipe, allergen)                  | ✓                     |          |             |
| Component contracts (interfaces)                 | ✓                     |          |             |
| React components                                 |                       | ✓        |             |
| CSS class utilities (cn, tw)                     |                       | ✓        |             |
| React Native StyleSheet                          |                       |          | ✓           |
| lucide-react icons                               |                       | ✓        |             |
| react-native-svg icons                           |                       |          | ✓           |
| Browser hooks (`useIsMobile`)                    |                       | ✓        |             |
| Native device hooks                              |                       |          | ✓           |
| Radix UI primitives                              |                       | ✓        |             |
| Behaviour hooks (repeatable rows, stepper, tags) | ✓ (`./react`)         |          |             |
| Pressable / Modal primitives                     |                       |          | ✓           |

---

## Mobile

See `docs/mobile-readiness.md` for how work is split between the packages.
Adding a native component means:

1. Put any data logic in `kkds-common`, and any stateful behaviour shared with
   web in `kkds-common/src/react/` (then use it from both packages).
2. Implement the component in `artifacts/kitchenkin-mobile/src/` with the web
   component's prop names, `onPress` for navigation and `renderImage` for images.
3. Add a Jest test and a story (the story runs axe in light and dark).
