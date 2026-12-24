# Changesets

Versioning and publishing for `@sverg84/kkds-*` packages (fixed group — shared
version line). Private `@workspace/*` packages are listed in `config.json`
`ignore` so they are never versioned or published.

## Contributor flow

1. After making a releasable change, run:

   ```sh
   pnpm changeset
   ```

2. Select the package(s), bump type (`patch` / `minor` / `major`), and a short summary.
3. Commit the new file under `.changeset/` with your PR.

Merging to `main` opens or updates a **Version Packages** PR. Merging that PR
publishes to npm via GitHub Actions. Feature merges alone never publish.

## KitchenKin bump

After a publish, `bump-consumers.yml` waits until all three packages have the
new version on npm, then starts Dependabot in `sverg84/kitchenkin`. It opens one
PR bumping them together. A failed or partial publish skips this.

If you finish a partial publish by hand, run it yourself: Actions → **Bump
consumers** → Run workflow, on `main`. Running it again is safe. If KitchenKin
already has the version, it ends with a warning and no PR.

## One-time repo setup

- On npmjs.com, configure a **Trusted publisher** for each of `@sverg84/kkds-common`,
  `@sverg84/kkds-web` and `@sverg84/kkds-mobile`: GitHub → `sverg84` / `kkds` /
  workflow `release.yml`. A package name that doesn't exist on npm yet can't
  have a trusted publisher, so publish its first version by hand (from a clean
  checkout of the release commit, after `pnpm run build:libs`:
  `pnpm --filter <name> publish --access public`), then add the publisher.
- Allow Actions read/write permission so the Version Packages PR can be created.
- Do not set `NPM_TOKEN` / `NODE_AUTH_TOKEN` on the Release workflow — publishing
  uses OIDC via `id-token: write`. Delete any leftover `NPM_TOKEN` secret if unused.
- For the KitchenKin bump, create a private GitHub App with the repository
  permission **Contents: Read and write** (the lowest that can start Dependabot)
  and no webhook, and install it on `sverg84/kitchenkin` only. In this repo's
  Actions settings, add its client ID as the variable
  `KK_DEPENDABOT_APP_CLIENT_ID` and a private key as the secret
  `KK_DEPENDABOT_APP_PRIVATE_KEY`.
