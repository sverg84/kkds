import type { Decorator, Preview } from "@storybook/react-vite";
import { waitFor } from "storybook/test";
import { MINIMAL_VIEWPORTS } from "storybook/viewport";

import "./storybook.css";
import { ThemeProvider, ToastProvider } from "../src";
import { applyTheme, type ResolvedTheme } from "../src/lib/theme-script";

type StoryTheme = ResolvedTheme | "side-by-side";

/**
 * Set per Vitest project (see vitest.config.ts) so CI runs every story's axe
 * checks, color contrast included, once in light and once in dark.
 */
declare const __KKDS_STORY_THEME__: ResolvedTheme | undefined;
const initialTheme: StoryTheme =
  typeof __KKDS_STORY_THEME__ === "undefined" ? "light" : __KKDS_STORY_THEME__;

export interface KkdsParameters {
  /**
   * The story renders its own `ThemeProvider` (theme toggle stories), so the
   * toolbar theme is not applied.
   */
  themeProvider?: boolean;
  /** Wrap the story in `ToastProvider`. */
  toasts?: boolean;
  /** Skip the padded canvas wrapper (full-page patterns). */
  bare?: boolean;
}

const withTheme: Decorator = (Story, context) => {
  const kkds = (context.parameters.kkds ?? {}) as KkdsParameters;
  const theme = (context.globals.theme ?? initialTheme) as StoryTheme;
  const padding = kkds.bare ? "" : "p-6";

  if (kkds.themeProvider) {
    return (
      <ThemeProvider defaultTheme="light" storageKey="kkds-storybook-theme">
        <div className={`min-h-full bg-background text-foreground ${padding}`}>
          <Story />
        </div>
      </ThemeProvider>
    );
  }

  if (theme === "side-by-side" && context.viewMode !== "docs") {
    // Portaled popups (dialogs, menus, toasts) follow <html>, which stays light.
    applyTheme("light");
    return (
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-2">
        <div className={`bg-background text-foreground ${padding || "p-0"}`}>
          <Story />
        </div>
        <div
          className={`dark bg-background text-foreground ${padding || "p-0"}`}
        >
          <Story />
        </div>
      </div>
    );
  }

  applyTheme(theme === "dark" ? "dark" : "light");
  return (
    <div className={`bg-background text-foreground ${padding}`}>
      <Story />
    </div>
  );
};

const withProviders: Decorator = (Story, context) => {
  const kkds = (context.parameters.kkds ?? {}) as KkdsParameters;
  if (!kkds.toasts) return <Story />;
  return (
    <ToastProvider>
      <Story />
    </ToastProvider>
  );
};

/**
 * Waits until no Base UI popup is mid-transition (entering or leaving).
 *
 * Runs after each story's `play` and before the a11y addon's axe check
 * (Storybook runs `afterEach` hooks in reverse, so this project hook goes
 * first). Without it, a play that ends by opening or closing a popup can
 * leave axe looking at transient markup: focus guards of a closing popup, or
 * a listbox before its label is wired up. That made such stories flaky.
 */
async function waitForTransitionsToSettle() {
  await waitFor(
    () => {
      const moving = document.querySelector(
        "[data-starting-style], [data-ending-style]",
      );
      if (moving) throw new Error("A popup is still transitioning");
    },
    { timeout: 3000 },
  );
  // Let Base UI commit the post-transition state (unmount, focus guards).
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
}

const preview: Preview = {
  // Decorators run inside-out: providers wrap the story, the theme wraps both.
  decorators: [withProviders, withTheme],
  afterEach: waitForTransitionsToSettle,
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
          { value: "side-by-side", title: "Light + dark", icon: "sidebyside" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: initialTheme,
  },
  parameters: {
    layout: "fullscreen",
    controls: {
      expanded: true,
      sort: "requiredFirst",
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
    a11y: {
      // Every story is an axe test: violations fail `pnpm test:stories`.
      test: "error",
      options: {
        // WCAG 2.2 AA plus best practices, matching the docs' contract.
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
        ...MINIMAL_VIEWPORTS,
        mobile: {
          name: "Mobile (375)",
          styles: { width: "375px", height: "812px" },
          type: "mobile",
        },
        tabletPortrait: {
          name: "Tablet (768)",
          styles: { width: "768px", height: "1024px" },
          type: "tablet",
        },
      },
    },
    docs: {
      toc: true,
    },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Accessibility",
          "Primitives",
          "Custom",
          "KitchenKin",
          ["*", "Patterns"],
        ],
      },
    },
  },
};

export default preview;
