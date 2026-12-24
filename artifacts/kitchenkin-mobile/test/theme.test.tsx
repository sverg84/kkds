import * as React from "react";
import { Text as RNText, useColorScheme } from "react-native";
import { act, render, screen } from "@testing-library/react-native";
import { tokens } from "@sverg84/kkds-common";
import {
  KkdsThemeProvider,
  motionToAnimated,
  parseEasing,
  useKkdsTheme,
  type KkdsTheme,
} from "../src";

// react-native's useColorScheme export reads this module.
jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({
  __esModule: true,
  default: jest.fn(() => "light"),
}));

function Probe({ onTheme }: { onTheme: (theme: KkdsTheme) => void }) {
  const theme = useKkdsTheme();
  onTheme(theme);
  return <RNText>{theme.scheme}</RNText>;
}

describe("KkdsThemeProvider", () => {
  it("follows the system appearance for 'system'", async () => {
    jest.mocked(useColorScheme).mockReturnValue("dark");
    let theme: KkdsTheme | undefined;
    await render(
      <KkdsThemeProvider>
        <Probe onTheme={(t) => (theme = t)} />
      </KkdsThemeProvider>,
    );
    expect(theme?.scheme).toBe("dark");
    expect(theme?.colors.background).toBe(tokens.color.dark.background);
  });

  it("switches when the preference changes", async () => {
    let theme: KkdsTheme | undefined;
    const onPreferenceChange = jest.fn();
    await render(
      <KkdsThemeProvider
        defaultPreference="light"
        onPreferenceChange={onPreferenceChange}
      >
        <Probe onTheme={(t) => (theme = t)} />
      </KkdsThemeProvider>,
    );
    expect(screen.getByText("light")).toBeOnTheScreen();
    await act(async () => theme!.setPreference("dark"));
    expect(screen.getByText("dark")).toBeOnTheScreen();
    expect(onPreferenceChange).toHaveBeenCalledWith("dark");
  });
});

describe("motion", () => {
  it("maps semantic motion to Animated options", () => {
    const options = motionToAnimated({
      duration: 200,
      ease: "cubic-bezier(0.4, 0, 0.2, 1)",
    });
    expect(options.duration).toBe(200);
    expect(options.easing(1)).toBeCloseTo(1);
    expect(parseEasing("ease-in")(0.5)).toBe(0.5);
  });
});
