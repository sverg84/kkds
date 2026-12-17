import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { getThemeScript } from "@sverg84/kkds-react/theme-script";

// PORT is injected by the artifact system in dev; defaults to 5173 for
// standalone / production-preview use.
const port = Number(process.env.PORT ?? "5173");

/** Applies the stored KKDS theme before first paint (no light flash). */
const kkdsThemeScript: Plugin = {
  name: "kkds-theme-script",
  transformIndexHtml: () => [
    { tag: "script", children: getThemeScript(), injectTo: "head-prepend" },
  ],
};

export default defineConfig({
  // Always serve from the domain root — no path prefix.
  base: "/",
  plugins: [
    react(),
    tailwindcss(),
    kkdsThemeScript,
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
        ]
      : []),
  ],
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  resolve: {
    dedupe: ["react", "react-dom"],
  },
});
