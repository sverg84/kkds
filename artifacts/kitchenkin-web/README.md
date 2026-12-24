# @sverg84/kkds-web

> **Pre-1.0.** This package is published for early adoption and feedback. The
> public API is not yet stable. Expect breaking changes before `1.0.0`. See
> [CHANGELOG.md](CHANGELOG.md) for the current version.

KitchenKin Design System — components, tokens, and styles for the web.

Built on shadcn/ui and Tailwind v4 with a warm food-forward palette (Quicksand,
coral-orange, cream, rich brown). Ships full light and dark mode out of the box.

---

## Installation

```sh
npm install @sverg84/kkds-web
# or
pnpm add @sverg84/kkds-web
```

### Peer dependencies

React 19 (`react` and `react-dom` `>=19.0.0`) is required and must be provided
by the consuming application.

```sh
npm install react@^19 react-dom@^19
```

---

## Setup

### 1. Import the stylesheet

Add this **once** at your app entry (e.g. `app/layout.tsx`, `main.tsx`, or a
root CSS file):

```tsx
import "@sverg84/kkds-web/styles.css";
```

`dist/styles.css` is pre-compiled, browser-ready CSS. It includes the
KKDS design tokens, all component styles, and Tailwind utilities for every
class used by the components. **You do not need Tailwind installed in your
application** to use this package's styles — the stylesheet is self-contained.

### 2. Import components

```tsx
import {
  RecipeCard,
  RecipeImage,
  RecipeMetadata,
  RecipeAuthor,
  CategoryBadge,
  AllergenBadge,
  RecipeSearchBar,
  RecipeCardSkeleton,
} from "@sverg84/kkds-web";

// Generic UI primitives (shadcn-based)
import { Button, Badge, Card, Input, Skeleton } from "@sverg84/kkds-web";

// Utilities
import { cn } from "@sverg84/kkds-web";
```

### 3. Token object (for non-CSS consumers)

```ts
import { tokens } from "@sverg84/kkds-web/tokens";

tokens.color.light.primary; // "#ff7b54"
tokens.color.dark.background; // "#1c1208"
tokens.fontFamily.sans; // ["Quicksand", ...]
tokens.radius; // "0.625rem"
```

### 4. Raw token JSON

```ts
import tokensJson from "@sverg84/kkds-web/tokens.json" assert { type: "json" };
```

---

## Package entry points

| Import                           | Description                                     |
| -------------------------------- | ----------------------------------------------- |
| `@sverg84/kkds-web`              | All components, hooks, and utilities (ESM/CJS)  |
| `@sverg84/kkds-web/server`       | React Server Component–safe subset              |
| `@sverg84/kkds-web/theme-script` | `getThemeScript()` for build tooling (no React) |
| `@sverg84/kkds-web/tokens`       | Portable hex token object (ESM/CJS + types)     |
| `@sverg84/kkds-web/tokens.json`  | Raw DTCG token JSON                             |
| `@sverg84/kkds-web/styles.css`   | Pre-compiled browser-ready stylesheet           |
| `@sverg84/kkds-web/package.json` | Package manifest                                |

---

## Next.js App Router

### Stylesheet

Import `@sverg84/kkds-web/styles.css` in your root layout:

```tsx
// app/layout.tsx
import "@sverg84/kkds-web/styles.css";
```

### Client boundary and Server Components

The package has two entry points:

| Entry                      | Marked `"use client"`? | Use it from                                                                                             |
| -------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `@sverg84/kkds-web`        | Yes, the whole bundle  | Client Components, or Server Components that only render KKDS with serialisable props                   |
| `@sverg84/kkds-web/server` | No                     | Server Components that render the RSC-safe subset, call helpers, or pass functions such as `renderLink` |

Importing the main entry from a Server Component gives you client references:
you can render them with plain props, but you can't call its helpers
(`isDietaryTag`, `cn`) or pass functions (`RecipeCard renderLink`). Use the
server entry for that:

```tsx
// app/recipes/page.tsx  (Server Component)
import Link from "next/link";
import { RecipeCard, ButtonLink, isDietaryTag } from "@sverg84/kkds-web/server";

export default async function RecipesPage() {
  const recipes = await fetchRecipes();
  return (
    <main>
      <ButtonLink render={<Link href="/recipes/new" />}>New recipe</ButtonLink>
      {recipes.map((r) => (
        <RecipeCard
          key={r.id}
          id={r.id}
          title={r.title}
          href={`/recipes/${r.id}`}
          renderLink={({ href, ...props }) => <Link href={href} {...props} />}
          tags={r.tags.filter(isDietaryTag)}
        />
      ))}
    </main>
  );
}
```

`/server` exports the components with no client state of their own:
AllergenBadge, AllergenList, CategoryBadge, DietaryBadge, IngredientList,
RecipeAuthor, RecipeCard, RecipeCardSkeleton, RecipeImage, RecipeMetadata,
RecipeSteps, Alert, Empty, Spinner, VisuallyHidden, AspectRatio, Badge, Button,
ButtonLink, Card, Input, Skeleton, Textarea, plus `cn`, tokens, motion and the
`@sverg84/kkds-common` types and helpers. Where one of them uses a client
primitive (IngredientList's `checkable` Checkbox, RecipeAuthor's Avatar),
the build imports it from the main entry, so it becomes a client island. The
build checks this (`scripts/check-rsc-boundaries.mjs`).

Interactive components (FavoriteButton, the editors, Tabs, Dialog, Toast, …)
are only in the main entry. Most need callbacks, so render them inside your
own `"use client"` component and pass data down as props.

---

## Dark mode

`dist/styles.css` uses the `.dark` class strategy: the dark palette applies
when `<html>` has `class="dark"`, and each theme sets `color-scheme`, so
scrollbars and native form controls match. KKDS ships a Light / Dark / System
theme switcher that needs no extra dependency:

| Export          | Kind             | Job                                                                        |
| --------------- | ---------------- | -------------------------------------------------------------------------- |
| `ThemeScript`   | Server Component | Applies the stored theme in `<head>` before first paint                    |
| `ThemeProvider` | Client component | Stores the choice in `localStorage`, follows the OS for System, syncs tabs |
| `ThemeToggle`   | Client component | Sun/moon icon button with a Light / Dark / System menu                     |
| `useTheme()`    | Client hook      | `{ theme, resolvedTheme, systemTheme, setTheme, themes }`                  |

```tsx
// app/layout.tsx (Next.js App Router, a Server Component)
import {
  ThemeProvider,
  ThemeScript,
  ThemeToggle,
} from "@sverg84/kkds-web/server";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>
          <header>
            <ThemeToggle />
          </header>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Why it hydrates cleanly**

- `ThemeScript` is a blocking inline script, so the right theme is on `<html>`
  before anything paints. It changes `<html>`'s `class` and `style`, which the
  server could not know, so put `suppressHydrationWarning` on `<html>`. That
  prop only affects the attributes of that one element.
- The preference lives in `localStorage`, not a cookie, so pages stay static:
  nothing reads `cookies()` or `headers()`, and choosing a theme sends no
  request.
- During SSR and hydration, `useTheme()` returns `theme: undefined` and then
  updates on the client. Render theme-dependent UI with `dark:` classes rather
  than by branching on `resolvedTheme`; `ThemeToggle` does this for its icon.
- `ThemeProvider` and `ThemeToggle` are client components with serialisable
  props, so a Server Component can render them, and children passed through
  the provider stay Server Components. `useTheme()` is client-only.

**Options:** `ThemeProvider` takes `storageKey` (default `"kkds-theme"`),
`defaultTheme` (default `"system"`) and `disableTransitionOnChange` (default
`true`). Pass the same `storageKey` and `defaultTheme` to `ThemeScript`.
`ThemeToggle` takes `label` (accessible name, default `"Color theme"`), `align`
and `className`.

**Without a server renderer** (e.g. a Vite SPA), inline the script into
`index.html` at build time; `@sverg84/kkds-web/theme-script` has no imports,
so a Vite config can load it:

```ts
// vite.config.ts
import { getThemeScript } from "@sverg84/kkds-web/theme-script";

const themeScript = {
  name: "kkds-theme-script",
  transformIndexHtml: () => [
    { tag: "script", children: getThemeScript(), injectTo: "head-prepend" },
  ],
};
```

Any other theme manager works too, as long as it toggles `.dark` on `<html>`.

---

## KitchenKin semantic components

These are the primary exports KKDS is designed around:

| Component                         | In `/server`? | Description                                                                                                                      |
| --------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `RecipeCard`                      | Yes           | Composite recipe card with image, metadata, badges                                                                               |
| `RecipeImage`                     | Yes           | Aspect-ratio image wrapper                                                                                                       |
| `RecipeMetadata`                  | Yes           | Prep time, cook time, servings, and yield row (times as strings or whole minutes)                                                |
| `RecipeAuthor`                    | Yes           | Avatar + author name                                                                                                             |
| `CategoryBadge`                   | Yes           | Pill badge for a recipe category                                                                                                 |
| `AllergenBadge`                   | Yes           | Pill badge for an allergen                                                                                                       |
| `IngredientList`                  | Yes           | Ingredients with sections, notes, optional items, scaling (ranges too) and an optional checklist                                 |
| `RecipeSteps`                     | Yes           | Numbered method steps                                                                                                            |
| `RecipeCardSkeleton`              | Yes           | Loading skeleton matching `RecipeCard`                                                                                           |
| `RecipeSearchBar`                 | No            | Search input with clear button                                                                                                   |
| `FavoriteButton`                  | No            | Optimistic favourite toggle                                                                                                      |
| `IngredientEditor` / `StepEditor` | No            | Add/remove row editors for forms, with optional reordering; IngredientEditor also takes sections, notes and an Optional checkbox |

---

## Accessibility

All KKDS semantic components delegate accessibility semantics to their
underlying shadcn/Base UI primitives. Ensure that:

- `RecipeSearchBar`'s `placeholder` is set to a locale-appropriate string; the
  input exposes an accessible name (`aria-label="Search recipes"` by default).
- `RecipeImage` always receives a required `alt` string (`alt=""` when decorative).
- Icon-only `Toggle` controls (including app-owned favorite compositions) set
  `aria-label`.

---

## Does my app need Tailwind?

**No.** `dist/styles.css` is pre-compiled and self-contained. Import it once at
your app root; no Tailwind configuration is required in the consuming
application.

If your own application also uses Tailwind v4, both stylesheets coexist without
conflict. Do not add a separate `@import "tailwindcss"` that scans
`node_modules/@sverg84/kkds-web` — the utilities are already embedded in
`dist/styles.css`.

---

## Releasing

This package is published to npm via [Changesets](https://github.com/changesets/changesets).

1. In a feature branch, run `pnpm changeset`, select `@sverg84/kkds-web` (and `@sverg84/kkds-common` when needed), choose a bump type, and commit the generated file under `.changeset/`.
2. Merge the feature PR to `main`. CI opens or updates a **Version Packages** PR.
3. Merge the Version Packages PR to publish. Feature merges alone do not publish.

See [`.changeset/README.md`](../../.changeset/README.md) for setup notes (trusted publishing, Actions permissions).

---

## License

MIT
