import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const src = (path: string) =>
  fileURLToPath(new URL(`./src/${path}`, import.meta.url));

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
    environment: "jsdom",
    include: ["test/**/*.test.{ts,tsx}"],
    setupFiles: ["./test/setup.ts"],
  },
});
