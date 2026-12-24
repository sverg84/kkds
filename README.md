# KKDS: KitchenKin Design System

A React component library and token system for [KitchenKin](https://github.com/sverg84/kitchenkin), a full-stack recipe app. KKDS turns KitchenKin's warm, food-forward look (coral-orange, cream, warm brown, Quicksand) into versioned npm packages with light and dark themes, a precompiled stylesheet, and an interactive documentation site.

[![@sverg84/kkds-web on npm](https://img.shields.io/npm/v/@sverg84/kkds-web?label=%40sverg84%2Fkkds-web)](https://www.npmjs.com/package/@sverg84/kkds-web)
[![@sverg84/kkds-mobile on npm](https://img.shields.io/npm/v/@sverg84/kkds-mobile?label=%40sverg84%2Fkkds-mobile)](https://www.npmjs.com/package/@sverg84/kkds-mobile)
[![@sverg84/kkds-common on npm](https://img.shields.io/npm/v/@sverg84/kkds-common?label=%40sverg84%2Fkkds-common)](https://www.npmjs.com/package/@sverg84/kkds-common)

![KKDS documentation site showing the recipe discovery pattern: search bar, filter chips, and recipe cards](docs/images/docs-site-recipe-discovery.png)

> **Status:** pre-1.0. The public API may still change. The [KitchenKin](https://github.com/sverg84/kitchenkin) web app is built on `@sverg84/kkds-web`, and its Expo app on `@sverg84/kkds-mobile`.

## What's in it

| Package                                               | What it is                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@sverg84/kkds-web`](artifacts/kitchenkin-web)       | React components for the web, a `"use client"` ESM/CJS bundle with types, and `styles.css`, a precompiled stylesheet. Consumers don't need Tailwind. Published as `@sverg84/kkds-react` up to 0.8.1.                                                                                   |
| [`@sverg84/kkds-mobile`](artifacts/kitchenkin-mobile) | React Native components for Expo apps, styled from the same tokens. Runs in Expo Go: no Expo dependency and no native code of its own.                                                                                                                                                 |
| [`@sverg84/kkds-common`](lib/kkds-common)             | Platform-neutral design tokens (`tokens`, and `nativeTokens` in dp/ms for React Native), motion semantics, domain types and helpers. Pure TypeScript. Its `./react` entry holds the behaviour hooks both component packages render (row editing, the servings stepper, tag selection). |
| [`kkds-site`](artifacts/kkds-site)                    | Interactive documentation: foundations, a live preview for every component, and KitchenKin page patterns. Live at [kkds.kitchenkin.app](https://kkds.kitchenkin.app), hosted on Vercel.                                                                                                |

### Components

KKDS is built in three layers:

1. **Primitives.** A curated shadcn/ui subset on [Base UI](https://base-ui.com): Button, Input, Select, Combobox, Dialog, Popover, Tabs, Toggle, Switch, Card, Badge, Skeleton, and more.
2. **KKDS primitives.** Field, Input Group, Empty, and Spinner, which give forms and empty states a consistent structure.
3. **KitchenKin components.** `RecipeCard`, `RecipeImage`, `RecipeMetadata`, `RecipeAuthor`, `CategoryBadge`, `AllergenBadge`, `RecipeSearchBar`, and `RecipeCardSkeleton`, built only from the layers below.

App-specific behavior stays in the app. Components take slots such as `action`, `renderLink`, and `renderImage` instead of importing a router or `next/image`, so they work in Next.js, Vite, or anything else that renders React.

`@sverg84/kkds-mobile` has the same KitchenKin components and the primitives a native app needs (Button, TextField, Checkbox, Switch, Tabs, Dialog, Select, …), with the web components' prop names. Navigation is `onPress`, and images go through `renderImage` (for `expo-image`). Logic both platforms need lives once, in `@sverg84/kkds-common` and `@sverg84/kkds-common/react`, so labels, announcements and focus rules match.

## Themes

![The KKDS overview page in light theme (left) and dark theme (right)](docs/images/themes-light-dark.png)

The dark theme uses warm brown surfaces instead of neutral grays, so it keeps the same food-forward character. Dark mode uses the `.dark` class strategy, so it works with `next-themes` or any theme switcher.

## Tokens

```mermaid
flowchart LR
  json["tokens.json<br/>(DTCG, in kkds-common)"]
  json --> ts["Generated TS token objects<br/>tokens + nativeTokens<br/>@sverg84/kkds-common"]
  json --> css["CSS custom properties<br/>light + .dark"]
  css --> tw["Tailwind v4 build<br/>(Vite + @tailwindcss/vite)"]
  tw --> dist["dist/styles.css<br/>@sverg84/kkds-web"]
  ts --> react["@sverg84/kkds-web/tokens"]
  ts --> native["StyleSheet values<br/>@sverg84/kkds-mobile"]
```

All colors, typography, spacing, radius, and motion values live in one file, [`lib/kkds-common/tokens.json`](lib/kkds-common/tokens.json). Build scripts generate the TypeScript token objects and the CSS theme from it. `nativeTokens` carries the same sizes and timings as numbers (density-independent pixels, milliseconds, bezier points) for React Native. The stylesheet is then compiled once with Tailwind v4 and shipped in the package.

**Trade-off:** shipping precompiled CSS means consumers don't need Tailwind or any content-scanning setup. The cost is that the stylesheet carries only the utilities KKDS components use. Apps that want their own Tailwind utilities run Tailwind alongside it.

## Quick start

```sh
npm install @sverg84/kkds-web
```

```tsx
import "@sverg84/kkds-web/styles.css";
import { AllergenBadge, Button, RecipeCard } from "@sverg84/kkds-web";

export function Example() {
  return (
    <>
      <RecipeCard
        title="Spaghetti Carbonara"
        description="Guanciale, eggs, pecorino, and black pepper."
        tags={["Pasta", "Weeknight"]}
        prepTime="10 min"
        cookTime="15 min"
        href="/recipes/carbonara"
      />
      <AllergenBadge label="Dairy" />
      <Button>Save recipe</Button>
    </>
  );
}
```

React 19 is a peer dependency. Entry points, the Next.js App Router notes, and the full component reference are in the [`@sverg84/kkds-web` README](artifacts/kitchenkin-web/README.md).

### Expo

```sh
npx expo install @sverg84/kkds-mobile react-native-svg lucide-react-native @expo-google-fonts/quicksand expo-font
```

```tsx
import { KkdsThemeProvider, RecipeCard } from "@sverg84/kkds-mobile";

<KkdsThemeProvider>
  <RecipeCard
    title="Spaghetti Carbonara"
    prepMinutes={10}
    cookMinutes={15}
    onPress={openRecipe}
  />
</KkdsThemeProvider>;
```

Font loading, theme persistence and images are in the [`@sverg84/kkds-mobile` README](artifacts/kitchenkin-mobile/README.md).

## Releases

Releases are versioned with [Changesets](https://github.com/changesets/changesets) and published from GitHub Actions ([`release.yml`](.github/workflows/release.yml)):

1. A pull request includes a changeset describing the bump.
2. Merging to `main` opens or updates a **Version Packages** PR.
3. Merging that PR publishes the packages to npm. They share a version line.
4. Once all of them are on npm, [`bump-consumers.yml`](.github/workflows/bump-consumers.yml) starts Dependabot in [KitchenKin](https://github.com/sverg84/kitchenkin), which opens a PR with the new version.

Publishing uses **npm trusted publishing (OIDC)**: there is no `NPM_TOKEN` secret in the repository. Every release since `0.2.0` has an npm **provenance attestation** linking the package to the workflow run that built it. Contributor steps are in [`.changeset/README.md`](.changeset/README.md).

## Repository layout

```
lib/kkds-common/            @sverg84/kkds-common: tokens.json, generated tokens, motion, domain types, ./react hooks
artifacts/kitchenkin-web/    @sverg84/kkds-web: web components, theme + CSS build scripts, package docs
artifacts/kitchenkin-mobile/ @sverg84/kkds-mobile: React Native components, Jest tests, native Storybook
artifacts/kkds-site/      Documentation site (Vite + React), consumes @sverg84/kkds-web
.changeset/               Release configuration
.github/workflows/        Release pipeline
```

A pnpm workspace. To work on it locally:

```sh
pnpm install
pnpm run typecheck                                   # builds the libraries, then typechecks everything
pnpm --filter @workspace/kkds-site run dev           # docs site at http://localhost:5173
```

## Docs

- [Architecture and design principles](artifacts/kitchenkin-web/docs/architecture.md)
- [Consuming KKDS in a web app](artifacts/kitchenkin-web/docs/consuming-web.md)
- [Component classification](artifacts/kitchenkin-web/docs/component-classification.md) · [Patterns](artifacts/kitchenkin-web/docs/patterns.md)
- [Consuming KKDS in an Expo app](artifacts/kitchenkin-web/docs/consuming-expo.md) · [Mobile architecture](artifacts/kitchenkin-web/docs/mobile-readiness.md)
- Audits: [API consistency](artifacts/kitchenkin-web/docs/api-consistency-audit.md) · [Accessibility, phase 2](artifacts/kitchenkin-web/docs/audit-phase2.md)

## Relationship to KitchenKin

KKDS started from KitchenKin's web styles. The hex palette was converted from the app's OKLCH theme, and Quicksand and the corner radius come from the app too. The components are shaped around KitchenKin's domain: recipes, tags, allergens, and authors. The KitchenKin web app is built on `@sverg84/kkds-web`, and its Expo app on `@sverg84/kkds-mobile`.

Demo photos on the documentation site are hotlinked from [Unsplash](https://unsplash.com/license).

## License

MIT
