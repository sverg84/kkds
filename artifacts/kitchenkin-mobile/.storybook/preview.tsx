import * as React from "react";
import { View } from "react-native";
import type { Decorator, Preview } from "@storybook/react-native-web-vite";
import { KkdsThemeProvider, useKkdsTheme, type ResolvedTheme } from "../src";
import { registerQuicksand } from "./fonts";

/** Set per Vitest project (vitest.config.ts) so axe runs in light and in dark. */
declare const __KKDS_STORY_THEME__: ResolvedTheme | undefined;
const initialTheme: ResolvedTheme =
  typeof __KKDS_STORY_THEME__ === "undefined" ? "light" : __KKDS_STORY_THEME__;

function Canvas({
  children,
  bare,
}: {
  children: React.ReactNode;
  bare: boolean;
}) {
  const theme = useKkdsTheme();
  React.useEffect(() => {
    // Modal content renders outside this view, on the page background.
    document.body.style.backgroundColor = theme.colors.background;
  }, [theme.colors.background]);
  return (
    <View
      style={{
        flex: 1,
        minHeight: "100%",
        padding: bare ? 0 : 24,
        backgroundColor: theme.colors.background,
      }}
    >
      {children}
    </View>
  );
}

const withTheme: Decorator = (Story, context) => {
  const preference = (context.globals.theme ?? initialTheme) as ResolvedTheme;
  const bare = Boolean(
    (context.parameters.kkds as { bare?: boolean } | undefined)?.bare,
  );
  return (
    <KkdsThemeProvider preference={preference}>
      <Canvas bare={bare}>
        <Story />
      </Canvas>
    </KkdsThemeProvider>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  loaders: [async () => ({ fonts: await registerQuicksand() })],
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "KKDS color theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: initialTheme },
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true, sort: "requiredFirst" },
    a11y: {
      // Every story is an axe test: violations fail `pnpm test:stories`.
      test: "error",
      options: {
        runOnly: {
          type: "tag",
          values: [
            "wcag2a",
            "wcag2aa",
            "wcag21a",
            "wcag21aa",
            "wcag22aa",
            "best-practice",
          ],
        },
        rules: {
          // Stories render components outside page landmarks.
          region: { enabled: false },
        },
      },
    },
    viewport: {
      options: {
        phone: {
          name: "Phone (390)",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
      },
    },
    options: {
      storySort: { order: ["Introduction", "Primitives", "KitchenKin"] },
    },
  },
};

export default preview;
