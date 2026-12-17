---
"@sverg84/kkds-react": minor
---

Add dark mode switching: `ThemeProvider`, `useTheme`, `ThemeToggle` (a Light / Dark / System menu) and `ThemeScript`, a Server Component that applies the stored theme before first paint. The preference is kept in `localStorage`, `system` follows `prefers-color-scheme` live, and changes sync across tabs. `ThemeScript`, `ThemeProvider` and `ThemeToggle` can all be imported from `@sverg84/kkds-react/server` in a root layout. The new `@sverg84/kkds-react/theme-script` entry exports `getThemeScript()` with no imports, for inlining into static HTML at build time.

Both themes now set `color-scheme`, so scrollbars and native form controls match the palette.

Removes the unused `next-themes` dependency.
