# @sverg84/kkds-common

## 0.3.2

### Patch Changes

- 7fdea5c: Ship the MIT LICENSE file inside both npm packages. Earlier versions declared `"license": "MIT"` but the published tarballs held no LICENSE file. No code changes.

## 0.3.1

### Patch Changes

- df3cf0d: Documentation-only release. The `@sverg84/kkds-react` README now describes the package as pre-1.0 (no longer "Pre-release 0.1.0"), lists React 19 as the peer dependency, and names Base UI instead of Radix as the primitive layer. The repository also gains an MIT LICENSE file, matching the `license` field both packages already declare. No code changes.

## 0.3.0

### Minor Changes

- 5d8e2b8: Improve accessibility before broader adoption: restore RecipeSearchBar clear focus, name Combobox icon controls, raise light-theme contrast for primary/muted/ring tokens, align focus rings, and honor prefers-reduced-motion.

## 0.2.2

### Patch Changes

- 9e1a6f6: Remove the unused in-package Vite preview SPA; the package is library-only and docs live in kkds-site.

## 0.2.1

### Patch Changes

- d16e1b4: Align package README and barrel docs with the public API after stabilization: correct hook naming (`useIsMobile`), remove inaccurate API claims, and clarify FavoriteButton as a composition pattern rather than an export.

## 0.2.0

### Minor Changes

- c3317ac: Stabilize the pre-adoption KKDS public API.

  - Export the Combobox component family.
  - Add Spinner size and accessible label APIs.
  - Standardize RecipeAuthor sizing and RecipeSearchBar value-change naming.
  - Rename the shared recipe tag formatter.
  - Require explicit RecipeImage alt text.
  - Align shared component contracts with the current React APIs.
