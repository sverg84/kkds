"use client";

import * as React from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import {
  DARK_COLOR_SCHEME_QUERY,
  THEMES,
  THEME_STORAGE_KEY,
  applyTheme,
  isThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from "#lib/theme-script";
import { Button } from "#components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "#components/ui/dropdown-menu";

// ── Preference store (localStorage, synced across providers and tabs) ────────

const listeners = new Set<() => void>();
/** Fallback when storage is unavailable (private mode, blocked cookies). */
const memoryStore = new Map<string, string>();

function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function writePreference(key: string, value: ThemePreference): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore.set(key, value);
  }
  for (const listener of listeners) listener();
}

function subscribePreference(key: string, onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === key) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// ── System preference store (prefers-color-scheme) ──────────────────────────

function subscribeSystem(onChange: () => void): () => void {
  const query = window.matchMedia(DARK_COLOR_SCHEME_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia(DARK_COLOR_SCHEME_QUERY).matches ? "dark" : "light";
}

/** Server and hydration snapshot: the theme is unknown until the client runs. */
const getServerSnapshot = () => undefined;

/** Stops CSS transitions for the frame in which the theme flips. */
function suppressTransitions(): () => void {
  const style = document.createElement("style");
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{transition:none!important}",
    ),
  );
  document.head.appendChild(style);
  return () => {
    // Force a style recalc with transitions off, then restore them.
    window.getComputedStyle(document.body);
    window.setTimeout(() => style.remove(), 1);
  };
}

// ── Context ─────────────────────────────────────────────────────────────────

export interface ThemeContextValue {
  /** The stored preference. `undefined` during SSR and hydration. */
  theme: ThemePreference | undefined;
  /** The theme in effect (`system` resolved). `undefined` until hydrated. */
  resolvedTheme: ResolvedTheme | undefined;
  /** The OS preference. `undefined` until hydrated. */
  systemTheme: ResolvedTheme | undefined;
  setTheme: (theme: ThemePreference) => void;
  themes: readonly ThemePreference[];
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children?: React.ReactNode;
  /** `localStorage` key. Match the one given to `ThemeScript`. */
  storageKey?: string;
  /** Used when nothing valid is stored. Default `"system"`. */
  defaultTheme?: ThemePreference;
  /** Skip CSS transitions while the theme flips. Default `true`. */
  disableTransitionOnChange?: boolean;
}

/**
 * Holds the Light / Dark / System preference, stores it in `localStorage`,
 * follows the OS setting for `system`, and keeps `<html>`'s `.dark` class
 * and `color-scheme` in sync (across tabs too).
 *
 * Render `ThemeScript` in `<head>` as well: it applies the theme before first
 * paint, and this provider takes over after hydration. A Server Component can
 * render this provider directly; its children stay Server Components.
 */
function ThemeProvider({
  children,
  storageKey = THEME_STORAGE_KEY,
  defaultTheme = "system",
  disableTransitionOnChange = true,
}: ThemeProviderProps) {
  const subscribe = React.useCallback(
    (onChange: () => void) => subscribePreference(storageKey, onChange),
    [storageKey],
  );
  const stored = React.useSyncExternalStore<string | null | undefined>(
    subscribe,
    () => readPreference(storageKey),
    getServerSnapshot,
  );
  const systemTheme = React.useSyncExternalStore<ResolvedTheme | undefined>(
    subscribeSystem,
    getSystemTheme,
    getServerSnapshot,
  );

  const theme: ThemePreference | undefined =
    stored === undefined
      ? undefined
      : isThemePreference(stored)
        ? stored
        : defaultTheme;
  const resolvedTheme: ResolvedTheme | undefined =
    theme === "system" ? systemTheme : theme;

  React.useLayoutEffect(() => {
    if (!resolvedTheme) return;
    const root = document.documentElement;
    const isApplied =
      root.classList.contains("dark") === (resolvedTheme === "dark") &&
      root.style.colorScheme === resolvedTheme;
    if (isApplied) return;
    const restore = disableTransitionOnChange ? suppressTransitions() : null;
    applyTheme(resolvedTheme, root);
    restore?.();
  }, [resolvedTheme, disableTransitionOnChange]);

  const setTheme = React.useCallback(
    (next: ThemePreference) => {
      if (isThemePreference(next)) writePreference(storageKey, next);
    },
    [storageKey],
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, systemTheme, setTheme, themes: THEMES }),
    [theme, resolvedTheme, systemTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/** Reads and sets the theme. Must be called under `ThemeProvider`. */
function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }
  return context;
}

// ── Toggle ──────────────────────────────────────────────────────────────────

const THEME_OPTIONS: Record<
  ThemePreference,
  { label: string; Icon: typeof SunIcon }
> = {
  light: { label: "Light", Icon: SunIcon },
  dark: { label: "Dark", Icon: MoonIcon },
  system: { label: "System", Icon: MonitorIcon },
};

export interface ThemeToggleProps {
  /** Accessible name of the trigger button and the option group. */
  label?: string;
  /** Menu alignment against the trigger. Default `"end"`. */
  align?: "start" | "center" | "end";
  className?: string;
}

/**
 * Icon button that opens a Light / Dark / System menu. The trigger's sun or
 * moon icon is picked by CSS (`dark:`), so its markup is the same on the
 * server and the client. Must be rendered under `ThemeProvider`.
 */
function ThemeToggle({
  label = "Color theme",
  align = "end",
  className,
}: ThemeToggleProps) {
  const { theme, setTheme, themes } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            className={className}
          />
        }
      >
        <SunIcon aria-hidden="true" className="dark:hidden" />
        <MoonIcon aria-hidden="true" className="hidden dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-36">
        <DropdownMenuRadioGroup
          aria-label={label}
          value={theme ?? null}
          onValueChange={(value: unknown) => {
            if (isThemePreference(value)) setTheme(value);
          }}
        >
          {themes.map((option) => {
            const { label: optionLabel, Icon } = THEME_OPTIONS[option];
            return (
              <DropdownMenuRadioItem key={option} value={option} closeOnClick>
                <Icon aria-hidden="true" />
                {optionLabel}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { ThemeProvider, ThemeToggle, useTheme };
