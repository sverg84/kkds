import * as React from "react";
import { useColorScheme } from "react-native";
import {
  nativeTokens,
  tokens,
  type NativeTokens,
  type ResolvedTheme,
  type ThemePreference,
} from "@sverg84/kkds-common";
import { useControllableState } from "@sverg84/kkds-common/react";

/** Every color role, as hex. The same roles as the web theme's CSS variables. */
export type KkdsColors = { [Role in keyof typeof tokens.color.light]: string };

/** Font family names per weight. React Native needs one family per weight. */
export interface KkdsFonts {
  normal: string;
  medium: string;
  semibold: string;
  bold: string;
}

/**
 * Quicksand as loaded by `@expo-google-fonts/quicksand`:
 * `useFonts({ Quicksand_400Regular, Quicksand_500Medium, … })`.
 */
export const QUICKSAND_FONTS: KkdsFonts = {
  normal: "Quicksand_400Regular",
  medium: "Quicksand_500Medium",
  semibold: "Quicksand_600SemiBold",
  bold: "Quicksand_700Bold",
};

export interface KkdsTheme {
  /** The applied theme. */
  scheme: ResolvedTheme;
  /** What the user picked. */
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  colors: KkdsColors;
  fonts: KkdsFonts;
  /** Sizes (dp), durations (ms) and easings from `@sverg84/kkds-common`. */
  tokens: NativeTokens;
}

const ThemeContext = React.createContext<KkdsTheme | null>(null);

export interface KkdsThemeProviderProps {
  /** Controlled preference. Persist it in the app (AsyncStorage, SecureStore…). */
  preference?: ThemePreference;
  /** Initial preference when uncontrolled. Default: `"system"`. */
  defaultPreference?: ThemePreference;
  onPreferenceChange?: (preference: ThemePreference) => void;
  /**
   * Font family names. Default: Quicksand from `@expo-google-fonts/quicksand`.
   * Until the app loads them, React Native falls back to the system font.
   */
  fonts?: Partial<KkdsFonts>;
  children: React.ReactNode;
}

/** The theme for a resolved scheme, without a provider (tests, previews). */
export function createKkdsTheme(
  scheme: ResolvedTheme,
  options: {
    preference?: ThemePreference;
    setPreference?: (preference: ThemePreference) => void;
    fonts?: Partial<KkdsFonts>;
  } = {},
): KkdsTheme {
  return {
    scheme,
    preference: options.preference ?? scheme,
    setPreference: options.setPreference ?? (() => undefined),
    colors: tokens.color[scheme],
    fonts: { ...QUICKSAND_FONTS, ...options.fonts },
    tokens: nativeTokens,
  };
}

/**
 * KkdsThemeProvider
 *
 * Supplies colors, fonts and tokens to every KKDS component. `"system"`
 * follows the device's appearance setting (`useColorScheme`). The provider
 * does not persist the preference: pass `preference` and
 * `onPreferenceChange` and store it in the app.
 */
export function KkdsThemeProvider({
  preference,
  defaultPreference = "system",
  onPreferenceChange,
  fonts,
  children,
}: KkdsThemeProviderProps) {
  const system = useColorScheme();
  const [current, setPreference] = useControllableState({
    value: preference,
    defaultValue: defaultPreference,
    onChange: onPreferenceChange,
  });
  const scheme: ResolvedTheme =
    current === "system" ? (system === "dark" ? "dark" : "light") : current;

  const fontKey = fonts ? JSON.stringify(fonts) : "";
  const theme = React.useMemo(
    () =>
      createKkdsTheme(scheme, { preference: current, setPreference, fonts }),
    // `fonts` is compared by value so an inline object doesn't rebuild the theme.
    // oxlint-disable-next-line react/exhaustive-deps
    [scheme, current, setPreference, fontKey],
  );

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

/**
 * The current KKDS theme. Outside a `KkdsThemeProvider` it follows the
 * device's appearance with the default fonts, so components still render.
 */
export function useKkdsTheme(): KkdsTheme {
  const theme = React.useContext(ThemeContext);
  const system = useColorScheme();
  const fallback = React.useMemo(
    () => createKkdsTheme(system === "dark" ? "dark" : "light"),
    [system],
  );
  return theme ?? fallback;
}

/**
 * Styles that depend on the theme, rebuilt only when it changes:
 * `const styles = useThemedStyles(makeStyles)` with
 * `const makeStyles = (t: KkdsTheme) => StyleSheet.create({ … })` defined
 * outside the component.
 */
export function useThemedStyles<T>(factory: (theme: KkdsTheme) => T): T {
  const theme = useKkdsTheme();
  return React.useMemo(() => factory(theme), [factory, theme]);
}

/** A hex color with an alpha channel: `withAlpha("#ff7b54", 0.5)` → `#ff7b5480`. */
export function withAlpha(hex: string, alpha: number): string {
  const value = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
  return `${hex.slice(0, 7)}${value.toString(16).padStart(2, "0")}`;
}
