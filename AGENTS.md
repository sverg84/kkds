# AGENTS.md

## Cursor Cloud specific instructions

This is a **pnpm + TypeScript monorepo** for the KitchenKin Design System (KKDS). There is **no backend, database, or Docker**. The only deployable product is a Vite React SPA (`kkds-site`); `@sverg84/kkds-common`, `@sverg84/kkds-web` and `@sverg84/kkds-mobile` are published libraries.

### Products

| Product                             | Package                | Dev / build command                                     | Port  |
| ----------------------------------- | ---------------------- | ------------------------------------------------------- | ----- |
| Standalone docs site                | `@workspace/kkds-site` | `PORT=19573 pnpm --filter @workspace/kkds-site run dev` | 19573 |
| Design-system library               | `@sverg84/kkds-web`    | `pnpm --filter @sverg84/kkds-web run build:lib`         | —     |
| Storybook (component workbench)     | `@sverg84/kkds-web`    | `pnpm --filter @sverg84/kkds-web run storybook`         | 6006  |
| React Native library (Expo)         | `@sverg84/kkds-mobile` | `pnpm --filter @sverg84/kkds-mobile run build:lib`      | —     |
| Native Storybook (react-native-web) | `@sverg84/kkds-mobile` | `pnpm --filter @sverg84/kkds-mobile run storybook`      | 6007  |

Artifact run definition for the docs site: `artifacts/kkds-site/.replit-artifact/artifact.toml`.

### Required: build workspace libraries before consumers

`@sverg84/kkds-common`, `@sverg84/kkds-web` and `@sverg84/kkds-mobile` export from `dist/`. After `pnpm install` (or a clean checkout), build them before typechecking or running `kkds-site`:

```sh
pnpm run build:libs
```

Without these, Vite dep-scan warns and TypeScript cannot resolve the workspace packages. Vite can still serve `kkds-site` once `dist/` exists (the dep-scan warning is then harmless).

`kkds-site` defaults `PORT` to 5173 and hardcodes `base: "/"`.

### Lint / typecheck / build / test

- Root `pnpm run typecheck` builds all three libraries (`build:libs`) and then typechecks every package.
- Per-package typecheck after libs are built:
  - `pnpm --filter @sverg84/kkds-web run typecheck`
  - `pnpm --filter @workspace/kkds-site run typecheck`
- Lint with Oxlint: `pnpm run lint` (config in `.oxlintrc.json`, no build needed; CI runs it and fails on warnings). For a deliberate exception, use `// oxlint-disable-next-line <rule> -- <reason>`; unused disable comments fail too. Lint does not replace typecheck, tests, or builds.
- Format with Oxfmt: `pnpm run format` (config in `.oxfmtrc.json`; CI runs `pnpm run format:check`). Generated files are ignored there. After formatting, rerun lint: a line that wraps can move out from under its `oxlint-disable-next-line` comment.
- Tests (Vitest + Testing Library + axe-core, jsdom) live in `artifacts/kitchenkin-web/test/`: `pnpm test` from the root (builds libs first) or `pnpm --filter @sverg84/kkds-web run test` once libs are built. They cover axe violations, keyboard/focus behaviour, ARIA wiring, and WCAG contrast of the generated theme (`test/tokens.test.ts`). Add a test with every new component; axe's `color-contrast` rule is off in jsdom, so new color tokens need a pair in `tokens.test.ts`.
- `@sverg84/kkds-common` has two entries. The root is pure TypeScript (no React, React Native, Expo, DOM or Next.js). `./react` (`src/react/`) holds behaviour hooks shared by the web and native packages: React only, no DOM, no React Native. `pnpm --filter @sverg84/kkds-common run check` enforces both, and `pnpm --filter @sverg84/kkds-common run test` covers the helpers and hooks. Put logic both platforms need there instead of duplicating it.
- `@sverg84/kkds-mobile` (`artifacts/kitchenkin-mobile/`): React Native components that must run in Expo Go — no `expo-*` dependencies and no native code; the only native peer is `react-native-svg`. Unit tests are Jest + React Native Testing Library on React Native's own renderer (`pnpm --filter @sverg84/kkds-mobile run test`), with native color pairs in `test/tokens.test.ts`. Stories run on react-native-web (`pnpm --filter @sverg84/kkds-mobile run test:stories`, axe in light and dark); in Storybook `lucide-react-native` is aliased to `lucide-react`. Add a Jest test and a story with every new native component.
- Production builds: `pnpm --filter @workspace/kkds-site run build`; libraries: `pnpm run build:libs`.
- Storybook (11, React + Vite) lives in `artifacts/kitchenkin-web/.storybook/` with stories in `artifacts/kitchenkin-web/stories/` (outside `src/`, so neither the library build nor `dist/styles.css` sees them). `pnpm storybook` serves it on port 6006, and `pnpm build-storybook` builds it. `pnpm test:stories` (CI runs it too) runs every story in headless Chromium, once in light and once in dark, and fails on render errors, failing `play` functions, or any axe violation. Color contrast is included, because a real browser computes colors. Install the browser once with `pnpm --filter @sverg84/kkds-web exec playwright install chromium`. Add a story file with every new component: a Playground, variant/state matrices, and `play` tests for keyboard behaviour. Don't silence an axe rule to make a story pass.
- Deploy: Vercel builds the docs site, then builds the web Storybook into `artifacts/kkds-site/dist/storybook` (served at `/storybook/`) and the native one into `dist/storybook-native` (`/storybook-native/`); see `vercel.json` and the root `build:vercel` script.

### Other gotchas

- **pnpm only** — root `preinstall` rejects npm/yarn.
- Do not disable `minimumReleaseAge` in `pnpm-workspace.yaml`.
- Package filters: `@sverg84/kkds-web` (web DS), `@sverg84/kkds-mobile` (native DS), `@sverg84/kkds-common` (tokens, types, hooks). `@sverg84/kkds-react` is the web package's old name (renamed at 0.9.0).
- npm publishing uses Changesets (`.github/workflows/release.yml`) with npm **trusted publishing** (OIDC). Do not inject `NPM_TOKEN` / `NODE_AUTH_TOKEN` into that workflow, and do not commit project-level `_authToken` `.npmrc` files.
- Design-system usage notes: `artifacts/kitchenkin-web/docs/AGENTS.md`, `artifacts/kitchenkin-mobile/README.md` and `artifacts/kkds-site/docs/AGENTS.md`.
- pnpm 11 fails installs on unreviewed build scripts: new packages with install scripts need an explicit `true`/`false` in `allowBuilds` (and `onlyBuiltDependencies` for pnpm 10).
