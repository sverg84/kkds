/**
 * Theme preference helpers shared by `ThemeScript`, `ThemeProvider` and
 * build tooling (`@sverg84/kkds-react/theme-script`).
 *
 * This module has no React or package imports, so a Vite or Node build
 * config can import it to inline the no-flash script into static HTML.
 */

export const THEMES = ["light", "dark", "system"] as const;

/** What the user picked. `system` follows `prefers-color-scheme`. */
export type ThemePreference = (typeof THEMES)[number];

/** The theme actually applied to the page. */
export type ResolvedTheme = Exclude<ThemePreference, "system">;

/** Default `localStorage` key for the stored preference. */
export const THEME_STORAGE_KEY = "kkds-theme";

export const DARK_COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * Applies a resolved theme to the document: the `.dark` class that the KKDS
 * stylesheet keys off, and `color-scheme` for native controls.
 */
export function applyTheme(
  theme: ResolvedTheme,
  root: HTMLElement = document.documentElement,
): void {
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export interface ThemeScriptOptions {
  /** `localStorage` key for the preference. Default `"kkds-theme"`. */
  storageKey?: string;
  /** Used when nothing valid is stored. Default `"system"`. */
  defaultTheme?: ThemePreference;
}

/** A JS string literal that is also safe inside an inline `<script>`. */
function scriptLiteral(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * Returns the inline script that applies the stored theme before first paint.
 *
 * Put it in `<head>` as a blocking (non-module, non-async) script so the page
 * never flashes the wrong theme. It changes `<html>`'s `class` and `style`
 * before React hydrates, so render `<html suppressHydrationWarning>`.
 */
export function getThemeScript({
  storageKey = THEME_STORAGE_KEY,
  defaultTheme = "system",
}: ThemeScriptOptions = {}): string {
  const key = scriptLiteral(storageKey);
  const fallback = scriptLiteral(
    isThemePreference(defaultTheme) ? defaultTheme : "system",
  );
  const query = scriptLiteral(DARK_COLOR_SCHEME_QUERY);
  return (
    "(function(){" +
    "var t;" +
    `try{t=window.localStorage.getItem(${key})}catch(e){}` +
    `if(t!=="light"&&t!=="dark"&&t!=="system")t=${fallback};` +
    "try{" +
    `if(t==="system")t=window.matchMedia(${query}).matches?"dark":"light";` +
    "var d=document.documentElement;" +
    'd.classList.toggle("dark",t==="dark");' +
    "d.style.colorScheme=t" +
    "}catch(e){}" +
    "})();"
  );
}
