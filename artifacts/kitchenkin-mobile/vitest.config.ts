import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import {
  defineConfig,
  type TestProjectInlineConfiguration,
} from "vitest/config";

/**
 * Every story as a test in headless Chromium (react-native-web): it must
 * render, its `play` must pass, and axe (color contrast included) must find
 * nothing. One project per theme. Unit tests run on Jest instead
 * (jest.config.cjs), against React Native's own renderer.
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
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react/jsx-dev-runtime",
        "react/jsx-runtime",
        "react-native-web",
      ],
    },
    define: { __KKDS_STORY_THEME__: JSON.stringify(theme) },
    test: {
      name: `storybook-${theme}`,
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
  test: {
    projects: [storybookProject("light"), storybookProject("dark")],
  },
});
