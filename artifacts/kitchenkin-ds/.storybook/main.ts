import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

const src = (path: string) =>
  fileURLToPath(new URL(`../src/${path}`, import.meta.url));

/**
 * Storybook for @sverg84/kkds-react.
 *
 * Stories live in `../stories`, outside `src/`, so the library build (tsup),
 * the RSC boundary check, and the published stylesheet never see them.
 */
const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  staticDirs: ["../public"],
  typescript: {
    // Props tables from the components' TypeScript types and JSDoc.
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      tsconfigPath: fileURLToPath(new URL("../tsconfig.json", import.meta.url)),
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // Keep Base UI / DOM attribute noise out of the props tables.
      propFilter: (prop) =>
        !prop.parent || !/node_modules/.test(prop.parent.fileName),
    },
  },
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      // tsconfig uses jsx: "preserve" for the library build; Storybook needs
      // the automatic runtime (as vitest.config.ts does for the tests).
      esbuild: { jsx: "automatic" },
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          "#components": src("components"),
          "#lib": src("lib"),
          "#hooks": src("hooks"),
        },
      },
    });
  },
};

export default config;
