/** Theme preference, shared by the web and native theme providers. */

export const THEME_PREFERENCES = ["light", "dark", "system"] as const;

/** What the user picked. `system` follows the device's appearance setting. */
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** The theme actually applied. */
export type ResolvedTheme = Exclude<ThemePreference, "system">;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}
