# AGENTS.md

## Cursor Cloud specific instructions

This is a **pnpm + TypeScript monorepo** for the KitchenKin Design System (KKDS). There is **no backend, database, or Docker**. The only deployable product is a Vite React SPA (`kkds-site`); `@sverg84/kkds-react` is a published library.

### Products

| Product | Package | Dev / build command | Port |
|---|---|---|---|
| Standalone docs site | `@workspace/kkds-site` | `PORT=19573 pnpm --filter @workspace/kkds-site run dev` | 19573 |
| Design-system library | `@sverg84/kkds-react` | `pnpm --filter @sverg84/kkds-react run build:lib` | — |
| Storybook (component workbench) | `@sverg84/kkds-react` | `pnpm --filter @sverg84/kkds-react run storybook` | 6006 |

Artifact run definition for the docs site: `artifacts/kkds-site/.replit-artifact/artifact.toml`.

### Required: build workspace libraries before consumers

`@sverg84/kkds-common` and `@sverg84/kkds-react` export from `dist/`. After `pnpm install` (or a clean checkout), build them before typechecking or running `kkds-site`:

```sh
pnpm --filter @sverg84/kkds-common run build
pnpm --filter @sverg84/kkds-react run build:lib
```

Without these, Vite dep-scan warns and TypeScript cannot resolve the workspace packages. Vite can still serve `kkds-site` once `dist/` exists (the dep-scan warning is then harmless).

`kkds-site` defaults `PORT` to 5173 and hardcodes `base: "/"`.

### Lint / typecheck / build / test

- Root `pnpm run typecheck` builds both libraries (`build:libs`) and then typechecks every package.
- Per-package typecheck after libs are built:
  - `pnpm --filter @sverg84/kkds-react run typecheck`
  - `pnpm --filter @workspace/kkds-site run typecheck`
- There is no ESLint config. Verify with typecheck, tests, and builds.
- Tests (Vitest + Testing Library + axe-core, jsdom) live in `artifacts/kitchenkin-ds/test/`: `pnpm test` from the root (builds libs first) or `pnpm --filter @sverg84/kkds-react run test` once libs are built. They cover axe violations, keyboard/focus behaviour, ARIA wiring, and WCAG contrast of the generated theme (`test/tokens.test.ts`). Add a test with every new component; axe's `color-contrast` rule is off in jsdom, so new color tokens need a pair in `tokens.test.ts`.
- Production builds: `pnpm --filter @workspace/kkds-site run build`; library: `pnpm --filter @sverg84/kkds-react run build:lib`.
- Storybook (11, React + Vite) lives in `artifacts/kitchenkin-ds/.storybook/` with stories in `artifacts/kitchenkin-ds/stories/` (outside `src/`, so neither the library build nor `dist/styles.css` sees them). `pnpm storybook` serves it on port 6006, and `pnpm build-storybook` builds it. `pnpm test:stories` (CI runs it too) runs every story in headless Chromium, once in light and once in dark, and fails on render errors, failing `play` functions, or any axe violation. Color contrast is included, because a real browser computes colors. Install the browser once with `pnpm --filter @sverg84/kkds-react exec playwright install chromium`. Add a story file with every new component: a Playground, variant/state matrices, and `play` tests for keyboard behaviour. Don't silence an axe rule to make a story pass.
- Deploy: Vercel builds the docs site, then builds Storybook into `artifacts/kkds-site/dist/storybook`, served at `/storybook/` (see `vercel.json`).

### Other gotchas

- **pnpm only** — root `preinstall` rejects npm/yarn.
- Do not disable `minimumReleaseAge` in `pnpm-workspace.yaml`.
- Package filter for the DS is `@sverg84/kkds-react`.
- npm publishing uses Changesets (`.github/workflows/release.yml`) with npm **trusted publishing** (OIDC). Do not inject `NPM_TOKEN` / `NODE_AUTH_TOKEN` into that workflow, and do not commit project-level `_authToken` `.npmrc` files.
- Design-system usage notes: `artifacts/kitchenkin-ds/docs/AGENTS.md` and `artifacts/kkds-site/docs/AGENTS.md`.
