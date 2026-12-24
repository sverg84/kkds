# KitchenKin Design System

This package defines the visual language for the project. Use it whenever you
build or restyle UI so every surface looks like the same product. It is a real
workspace package (`@sverg84/kkds-web`): other artifacts depend on it and import
its theme and components directly.

## What's here

- Token source of truth lives in `@sverg84/kkds-common` (`tokens.json`, DTCG
  format): colors (full light and dark sets), typography, spacing, and radius.
- `scripts/build-theme.mjs` (`pnpm theme`) — generates `src/index.css` and
  `public/favicon.svg` from `@sverg84/kkds-common/tokens.json`.
- `src/index.css` — GENERATED shadcn theme (web), exported as `./styles.css`.
- `src/generated/tokens.tsx` — hex token object, the package's `.` and
  `./tokens` entry. Expo apps use `@sverg84/kkds-mobile` instead.
- `public/favicon.svg` — GENERATED app icon from tokens + the title.
- `src/components/ui/` — the shadcn / Base UI component library, themed by the
  tokens, re-exported from the package barrel (`@sverg84/kkds-web`), including
  `Combobox` (searchable/filterable option selection).
- `src/components/kkds/` — KitchenKin semantic components (Layer 3) that compose
  KKDS primitives into food-domain UI. Stateless ones are exported from `src/server.ts` (`@sverg84/kkds-web/server`, no `"use client"`) for React Server Components; interactive ones declare `"use client"` and are only in the main entry. Anything reachable from `src/server.ts` must not use state, effects, refs, context, or Base UI `useRender` (use `#lib/render-slot` instead); `test/server-entry.test.tsx` and `scripts/check-rsc-boundaries.mjs` enforce this. For links styled as buttons use `ButtonLink`, never `Button render={<a />}`.
  Exported components:
  - `RecipeImage` — aspect-ratio-constrained recipe photograph with warm placeholder
  - `RecipeMetadata` — prep time, cook time, servings, and yield row with icons (`prepMinutes` / `cookMinutes` are formatted for you)
  - `CategoryBadge` — warm secondary badge for recipe categories and cuisines
  - `AllergenBadge` — muted outline badge for dietary constraints and allergen warnings
  - `RecipeAuthor` — Avatar + name identity row in default and sm sizes
  - `RecipeCard` — primary recipe content unit (image + title + tags + metadata)
  - `RecipeCardSkeleton` — loading placeholder matching RecipeCard dimensions exactly
  - `RecipeSearchBar` _(client)_ — controlled search input with icon prefix and clear button
- `src/lib/` (`cn`) and `src/hooks/` (`useIsMobile`) — re-exported from the
  package barrel.
- Dark mode — `src/components/ui/theme.tsx` (`ThemeProvider`, `useTheme`,
  `ThemeToggle`; client), `src/components/ui/theme-script.tsx` (`ThemeScript`;
  server) and `src/lib/theme-script.tsx` (`getThemeScript`, no imports, also
  the `./theme-script` entry). The preference is stored in `localStorage`
  and applied as `.dark` + `color-scheme` on `<html>`. Render theme-dependent
  UI with `dark:` classes, not by branching on `useTheme()`, so server and
  client markup match. See the README "Dark mode" section.
- **Storybook** (`.storybook/`, `stories/`) is the per-component workbench:
  every exported component in each variant, size, state and theme, with `play`
  tests for keyboard and ARIA behaviour. Stories import from `../../src` and
  share sample data from `stories/fixtures.tsx` (offline data-URI images).
  `pnpm test:stories` runs each story in Chromium in light and dark with axe,
  contrast included. Add a story file alongside the test for every new
  component. `stories/Accessibility.mdx` documents the a11y contract.
- **Documentation / living style guide** lives in the separate consumer package
  `@workspace/kkds-site` (`artifacts/kkds-site/`), not in this package. That site
  owns `src/preview/` (registry, foundations, demos, pattern pages) and imports
  `@sverg84/kkds-web` like any other consumer. See
  `artifacts/kkds-site/docs/AGENTS.md`.
- `docs/consuming-web.md` and `docs/consuming-expo.md` — platform-specific usage.
- `docs/migrating-web.md` and `docs/migrating-expo.md` — replacing scaffolded or
  existing local design-system implementations.
- `docs/audit-phase2.md` — source-evidence audit for KitchenKin Layer 3 concepts;
  includes RSC notes and why each concept was exported vs. kept as a pattern
  (e.g. FavoriteButton remains a pattern).
- `docs/api-consistency-audit.md` — public API consistency audit (prop naming,
  className, refs, render props, controlled APIs, events, docs gaps) with a
  phased migration plan. Phase 1 (Combobox + correctness) and Phase 2 (direct
  pre-adoption renames: `sm`, `onValueChange`, `formatTagLabel`, required `alt`)
  are complete.
- `docs/patterns.md` — markdown documentation for the four applied-example patterns
  (Recipe Discovery, Recipe Detail, Profile Tabs, Loading & Empty). The authoritative
  reference for AI agents building KitchenKin interfaces.

Every source file in this package is a `.tsx` file, including token, utility,
and hook modules with no JSX, so every export below is a single `*.tsx` glob. Do
not add `.ts` files here.

## What this package exports

Public entry points (see `package.json` `exports`):

```jsonc
".":              { "types": "./dist/index.d.ts", "import": "./dist/index.js", "require": "./dist/index.cjs" },
"./server":       { "types": "./dist/server.d.ts", "import": "./dist/server.js", "require": "./dist/server.cjs" },
"./theme-script": { "types": "./dist/theme-script.d.ts", "import": "./dist/theme-script.js", "require": "./dist/theme-script.cjs" },
"./tokens":       { "types": "./dist/tokens.d.ts", "import": "./dist/tokens.js", "require": "./dist/tokens.cjs" },
"./tokens.json":  "./tokens.json",
"./styles.css":   "./dist/styles.css",
"./package.json": "./package.json"
```

There are **no** `./components/*`, `./lib/*`, or `./hooks/*` subpath exports.
Import components, hooks, and `cn` from the package root barrel
(`@sverg84/kkds-web`). The barrel inventory lives in `src/index.ts`.

Import KitchenKin semantic components from the barrel export:

```ts
import {
  RecipeCard,
  RecipeCardSkeleton,
  RecipeImage,
  RecipeMetadata,
  RecipeAuthor,
  CategoryBadge,
  AllergenBadge,
  RecipeSearchBar,
} from "@sverg84/kkds-web";
```

Components import each other with relative paths internally. Never use a `@/`
alias inside this package. Components added through shadcn may use this
package's `#components/*`, `#lib/*`, and `#hooks/*` imports from `package.json`.

## Editing and maintaining the design system

Edit tokens in `@sverg84/kkds-common` only, then regenerate:

```sh
pnpm --filter @sverg84/kkds-common run tokens
pnpm --filter @sverg84/kkds-web run theme
```

Or rebuild the library (`pnpm --filter @sverg84/kkds-web run build:lib`), which
runs `theme` before `tsup` and CSS packaging. Never hand-edit `src/index.css` or
`src/generated/tokens.tsx`.

Every user-facing web component exported from this package should have a family
story under `artifacts/kkds-site/src/preview/demos/` covering variants, sizes,
and important states. Register each family once in
`artifacts/kkds-site/src/preview/registry.tsx`. If a component API changes,
update the matching demo and registry entry in the same change.

KitchenKin semantic components live under `src/components/kkds/`. Add or update a
`DocBlock` on the corresponding kkds-site demo page. Update
`docs/audit-phase2.md` and `docs/patterns.md` when adding new components or
patterns.

React Native components live in `@sverg84/kkds-mobile`
(`artifacts/kitchenkin-mobile/`), not here; see `docs/mobile-readiness.md` and
`docs/consuming-expo.md`. Behaviour both platforms need (row editing, the
servings stepper, tag selection) lives in `@sverg84/kkds-common/react`; this
package's components render those hooks, so change the hook, not a copy.

## Prototyping on the canvas

Use the mockup-sandbox skill's "Design systems" flow. It creates a sandbox entry
for `@sverg84/kkds-web` and renders mockups using this package's theme and components.

## Consuming this package

Never copy token values, component source, hooks, or these docs into a consuming
artifact. Add `@sverg84/kkds-web` as a `workspace:*` dependency, run `pnpm install`,
and import directly from this package.

Read only the guides required by the current task:

- Building or styling web UI: `artifacts/kitchenkin-web/docs/consuming-web.md`
- Building or styling Expo UI: `artifacts/kitchenkin-web/docs/consuming-expo.md`
- Building KitchenKin UI patterns: `artifacts/kitchenkin-web/docs/patterns.md`
- Replacing an existing or scaffolded web theme/component library:
  `artifacts/kitchenkin-web/docs/migrating-web.md`
- Replacing existing or scaffolded Expo theme/hooks/components:
  `artifacts/kitchenkin-web/docs/migrating-expo.md`

A freshly scaffolded app counts as a migration when it still contains local
theme, hook, or component copies that this package supersedes. Read the platform
consumption guide first, then its migration guide before authoring UI.

For web/static consumers, follow the workspace dependency placement rules from
the pnpm-workspace skill. Expo is a runtime consumer, so the package belongs in
`dependencies`.

Before migrating an entire app, render one platform-appropriate primitive from
the package and run the consumer's typecheck and dev server. Proceed only after
the import resolves and the primitive uses this design system's theme.

## Universal rules

- Match exact token values. Do not invent colors, fonts, spacing, or radii in a
  consuming app.
- Keep product data, navigation, application state, and product-specific
  compositions in the app. Product-agnostic visual primitives belong here.
- Read these docs in place. Do not copy them into another artifact.
- When building KitchenKin interfaces, read `docs/patterns.md` first — it
  documents which KKDS components compose each major UI pattern and what layout
  conventions to follow.
