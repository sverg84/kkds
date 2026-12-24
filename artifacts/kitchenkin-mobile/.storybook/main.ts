import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-native-web-vite";

/**
 * Storybook for @sverg84/kkds-mobile, rendered in the browser with
 * react-native-web. It is the component workbench and the a11y gate:
 * `pnpm test:stories` runs every story in Chromium with axe, in light and
 * dark. iOS and Android behaviour is covered by the Jest tests (React
 * Native's renderer) and by the KitchenKin app's simulator flows.
 */
const config: StorybookConfig = {
  framework: "@storybook/react-native-web-vite",
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.tsx"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-vitest",
  ],
  typescript: {
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      tsconfigPath: fileURLToPath(new URL("../tsconfig.json", import.meta.url)),
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // Keep React Native's View/Text props out of the tables.
      propFilter: (prop) =>
        !prop.parent || !/node_modules/.test(prop.parent.fileName),
    },
  },
  async viteFinal(config) {
    const { mergeConfig } = await import("vite");
    return mergeConfig(config, {
      resolve: {
        alias: {
          // Same icons and props, drawn as DOM <svg>. react-native-svg's web
          // build doesn't bundle with react-native-web; icons are decorative,
          // and the native renderer is covered by Jest and the app's flows.
          "lucide-react-native": "lucide-react",
        },
      },
    });
  },
};

export default config;
