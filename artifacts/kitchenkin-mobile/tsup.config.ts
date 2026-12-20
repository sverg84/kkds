import { defineConfig } from "tsup";

/**
 * ESM + CJS with types. React, React Native and the icon/SVG peers stay
 * external so the app's Metro bundler resolves its own copies, and so does
 * kkds-common (a dependency, shared with the app).
 */
export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm", "cjs"],
  dts: true,
  clean: false,
  splitting: false,
  sourcemap: false,
  treeshake: true,
  outDir: "dist",
  external: [
    "react",
    "react/jsx-runtime",
    "react-native",
    "react-native-svg",
    "lucide-react-native",
    "@sverg84/kkds-common",
    "@sverg84/kkds-common/react",
  ],
  outExtension({ format }) {
    return { js: format === "cjs" ? ".cjs" : ".js" };
  },
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
