import { getThemeScript, type ThemeScriptOptions } from "#lib/theme-script";

export interface ThemeScriptProps extends ThemeScriptOptions {
  /** CSP nonce, if your Content-Security-Policy requires one. */
  nonce?: string;
}

/**
 * Applies the stored theme before first paint, so the page never flashes the
 * wrong theme. A Server Component: render it inside `<head>` of the root
 * layout, and add `suppressHydrationWarning` to `<html>` because the script
 * sets its `class` and `style` before React hydrates.
 *
 * ```tsx
 * import { ThemeScript } from "@sverg84/kkds-react/server";
 *
 * <html lang="en" suppressHydrationWarning>
 *   <head><ThemeScript /></head>
 *   <body><ThemeProvider>{children}</ThemeProvider></body>
 * </html>
 * ```
 *
 * Pass the same `storageKey` and `defaultTheme` to `ThemeProvider`.
 */
function ThemeScript({ nonce, storageKey, defaultTheme }: ThemeScriptProps) {
  return (
    <script
      nonce={nonce}
      // Browsers hide `nonce` from the DOM after parsing, which would
      // otherwise be reported as a hydration mismatch.
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: getThemeScript({ storageKey, defaultTheme }),
      }}
    />
  );
}

export { ThemeScript };
