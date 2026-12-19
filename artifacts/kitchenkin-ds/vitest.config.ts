import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import {
  defineConfig,
  type TestProjectInlineConfiguration,
} from "vitest/config";

const src = (path: string) =>
  fileURLToPath(new URL(`./src/${path}`, import.meta.url));

/**
 * Every story as a test in headless Chromium: it must render, its `play`
 * function must pass, and axe must find no violations. Unlike the jsdom unit
 * tests, a real browser computes colors, so axe's color-contrast rule runs.
 * One project per theme, so contrast is checked in light and dark.
 */
function storybookProject(
  theme: "light" | "dark",
): TestProjectInlineConfiguration {
  return {
    extends: true,
    plugins: [
      storybookTest({
        configDir: fileURLToPath(new URL("./.storybook", import.meta.url)),
      }),
    ],
    // Pre-bundle up front: a mid-run dependency re-optimisation reloads the
    // browser and breaks the run.
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react/jsx-dev-runtime",
        "react/jsx-runtime",
      ],
    },
    define: {
      // Read by .storybook/preview.tsx as the initial `theme` global.
      __KKDS_STORY_THEME__: JSON.stringify(theme),
    },
    test: {
      name: `storybook-${theme}`,
      // Both themes run in parallel browsers; give slow CI machines headroom.
      testTimeout: 30_000,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        instances: [{ browser: "chromium" }],
      },
    },
  };
}

export default defineConfig({
  // tsconfig uses jsx: "preserve" for the library build; tests need the
  // React 17+ automatic runtime.
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: {
      "#components": src("components"),
      "#lib": src("lib"),
      "#hooks": src("hooks"),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["test/**/*.test.{ts,tsx}"],
          setupFiles: ["./test/setup.ts"],
        },
      },
      storybookProject("light"),
      storybookProject("dark"),
    ],
  },
});
