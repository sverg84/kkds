# KKDS: KitchenKin Design System

A React component library and token system for [KitchenKin](https://github.com/sverg84/kitchenkin), a full-stack recipe app. KKDS turns KitchenKin's warm, food-forward look (coral-orange, cream, warm brown, Quicksand) into versioned npm packages with light and dark themes, a precompiled stylesheet, and an interactive documentation site.

[![@sverg84/kkds-react on npm](https://img.shields.io/npm/v/@sverg84/kkds-react?label=%40sverg84%2Fkkds-react)](https://www.npmjs.com/package/@sverg84/kkds-react)
[![@sverg84/kkds-common on npm](https://img.shields.io/npm/v/@sverg84/kkds-common?label=%40sverg84%2Fkkds-common)](https://www.npmjs.com/package/@sverg84/kkds-common)

![KKDS documentation site showing the recipe discovery pattern: search bar, filter chips, and recipe cards](docs/images/docs-site-recipe-discovery.png)

> **Status:** pre-1.0 (`0.3.0`). The public API may still change. KKDS is derived from the KitchenKin web app's visual language, but **the KitchenKin app does not use these packages yet**. Adoption is planned, not done.

## What's in it

| Package | What it is |
| --- | --- |
| [`@sverg84/kkds-react`](artifacts/kitchenkin-ds) | React components, a `"use client"` ESM/CJS bundle with types, and `styles.css`, a precompiled stylesheet. Consumers don't need Tailwind. |
| [`@sverg84/kkds-common`](lib/kkds-common) | Platform-neutral design tokens, motion semantics, and domain types (`RecipeSummary`, `AllergenTag`, …). Pure TypeScript with no React or DOM dependencies, so a future React Native package can share it. |
| [`kkds-site`](artifacts/kkds-site) | Interactive documentation: foundations, a live preview for every component, and KitchenKin page patterns. Live at [kkds.kitchenkin.app](https://kkds.kitchenkin.app), hosted on Vercel. |

### Components

KKDS is built in three layers:

1. **Primitives.** A curated shadcn/ui subset on [Base UI](https://base-ui.com): Button, Input, Select, Combobox, Dialog, Popover, Tabs, Toggle, Switch, Card, Badge, Skeleton, and more.
2. **KKDS primitives.** Field, Input Group, Empty, and Spinner, which give forms and empty states a consistent structure.
3. **KitchenKin components.** `RecipeCard`, `RecipeImage`, `RecipeMetadata`, `RecipeAuthor`, `CategoryBadge`, `AllergenBadge`, `RecipeSearchBar`, and `RecipeCardSkeleton`, built only from the layers below.

App-specific behavior stays in the app. Components take slots such as `action`, `renderLink`, and `renderImage` instead of importing a router or `next/image`, so they work in Next.js, Vite, or anything else that renders React.

## Themes

![The KKDS overview page in light theme (left) and dark theme (right)](docs/images/themes-light-dark.png)

The dark theme uses warm brown surfaces instead of neutral grays, so it keeps the same food-forward character. Dark mode uses the `.dark` class strategy, so it works with `next-themes` or any theme switcher.

## Tokens

```mermaid
flowchart LR
  json["tokens.json<br/>(DTCG, in kkds-common)"]
  json --> ts["Generated TS token object<br/>@sverg84/kkds-common"]
  json --> css["CSS custom properties<br/>light + .dark"]
  css --> tw["Tailwind v4 build<br/>(Vite + @tailwindcss/vite)"]
  tw --> dist["dist/styles.css<br/>@sverg84/kkds-react"]
  ts --> react["@sverg84/kkds-react/tokens"]
```

All colors, typography, spacing, radius, and motion values live in one file, [`lib/kkds-common/tokens.json`](lib/kkds-common/tokens.json). Build scripts generate the TypeScript token object and the CSS theme from it. The stylesheet is then compiled once with Tailwind v4 and shipped in the package.

**Trade-off:** shipping precompiled CSS means consumers don't need Tailwind or any content-scanning setup. The cost is that the stylesheet carries only the utilities KKDS components use. Apps that want their own Tailwind utilities run Tailwind alongside it.

## Quick start

```sh
npm install @sverg84/kkds-react
```

```tsx
import "@sverg84/kkds-react/styles.css";
import { AllergenBadge, Button, RecipeCard } from "@sverg84/kkds-react";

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

React 19 is a peer dependency. Entry points, the Next.js App Router notes, and the full component reference are in the [`@sverg84/kkds-react` README](artifacts/kitchenkin-ds/README.md).

## Releases

Releases are versioned with [Changesets](https://github.com/changesets/changesets) and published from GitHub Actions ([`release.yml`](.github/workflows/release.yml)):

1. A pull request includes a changeset describing the bump.
2. Merging to `main` opens or updates a **Version Packages** PR.
3. Merging that PR publishes both packages to npm. They share a version line.

Publishing uses **npm trusted publishing (OIDC)**: there is no `NPM_TOKEN` secret in the repository. Every release since `0.2.0` has an npm **provenance attestation** linking the package to the workflow run that built it. Contributor steps are in [`.changeset/README.md`](.changeset/README.md).

## Repository layout

```
lib/kkds-common/          @sverg84/kkds-common: tokens.json, generated tokens, motion, domain types
artifacts/kitchenkin-ds/  @sverg84/kkds-react: components, theme + CSS build scripts, package docs
artifacts/kkds-site/      Documentation site (Vite + React), consumes @sverg84/kkds-react
.changeset/               Release configuration
.github/workflows/        Release pipeline
```

A pnpm workspace. To work on it locally:

```sh
pnpm install
pnpm run typecheck                                   # builds both libraries, then typechecks everything
pnpm --filter @workspace/kkds-site run dev           # docs site at http://localhost:5173
```

## Docs

- [Architecture and design principles](artifacts/kitchenkin-ds/docs/architecture.md)
- [Consuming KKDS in a web app](artifacts/kitchenkin-ds/docs/consuming-web.md)
- [Component classification](artifacts/kitchenkin-ds/docs/component-classification.md) · [Patterns](artifacts/kitchenkin-ds/docs/patterns.md)
- [Mobile readiness](artifacts/kitchenkin-ds/docs/mobile-readiness.md) (React Native package not built yet)
- Audits: [API consistency](artifacts/kitchenkin-ds/docs/api-consistency-audit.md) · [Accessibility, phase 2](artifacts/kitchenkin-ds/docs/audit-phase2.md)

## Relationship to KitchenKin

KKDS started from KitchenKin's web styles. The hex palette was converted from the app's OKLCH theme, and Quicksand and the corner radius come from the app too. The components are shaped around KitchenKin's domain: recipes, tags, allergens, and authors. The KitchenKin app still uses its own in-repo shadcn components. Moving it to `@sverg84/kkds-react` is future work.

Demo photos on the documentation site are hotlinked from [Unsplash](https://unsplash.com/license).

## License

MIT
