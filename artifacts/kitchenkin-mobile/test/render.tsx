import * as React from "react";
import { AccessibilityInfo } from "react-native";
import { render } from "@testing-library/react-native";
import { KkdsThemeProvider, type KkdsThemeProviderProps } from "../src";

/** Renders inside a KkdsThemeProvider (light by default). */
export function renderWithTheme(
  ui: React.ReactElement,
  options: Partial<Omit<KkdsThemeProviderProps, "children">> = {},
) {
  return render(
    <KkdsThemeProvider defaultPreference="light" {...options}>
      {ui}
    </KkdsThemeProvider>,
  );
}

/** Messages passed to `AccessibilityInfo.announceForAccessibility`, in order. */
export function announcements(): string[] {
  return (AccessibilityInfo.announceForAccessibility as jest.Mock).mock.calls.map(
    ([message]) => message as string,
  );
}
