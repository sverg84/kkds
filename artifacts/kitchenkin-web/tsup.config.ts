import { readFileSync } from "node:fs";
import { defineConfig, type Options } from "tsup";

type Plugin = NonNullable<Options["esbuildPlugins"]>[number];

const PACKAGE_NAME = "@sverg84/kkds-web";

const shared: Options = {
  format: ["esm", "cjs"],
  dts: true,
  // dist is wiped by the build:lib script before this runs; clean:true here
  // would be redundant but harmless — kept false to make the sequence explicit.
  clean: false,
  splitting: false,
  sourcemap: false,
  external: ["react", "react-dom", "react/jsx-runtime"],
  outDir: "dist",
  tsconfig: "tsconfig.json",
  // Ensure node_modules conditions resolve to browser/module builds.
  esbuildOptions(options) {
    options.conditions = ["module"];
    options.jsx = "automatic";
  },
};

/** True when a source file starts with a "use client" directive. */
function isClientModule(path: string): boolean {
  if (!/\.[cm]?[jt]sx?$/.test(path)) return false;
  const head = readFileSync(path, "utf8").trimStart();
  return /^["']use client["']/.test(head);
}

/**
 * Keeps "use client" boundaries in the server bundle.
 *
 * Bundling drops per-file directives, so a client module inlined into
 * dist/server.js would lose its boundary and break in a Server Component.
 * This plugin turns every local import of a "use client" module into an
 * import from the package's main entry, which is itself one "use client"
 * module. The imported names (Checkbox, Avatar, …) are all exported there,
 * so they arrive in the server bundle as client references.
 */
const clientBoundary: Plugin = {
  name: "kkds-client-boundary",
  setup(build) {
    build.onResolve({ filter: /^(\.|#)/ }, async (args) => {
      if (args.pluginData?.kkdsResolved) return undefined;
      const result = await build.resolve(args.path, {
        importer: args.importer,
        resolveDir: args.resolveDir,
        kind: args.kind,
        pluginData: { kkdsResolved: true },
      });
      if (result.errors.length > 0) return undefined;
      if (isClientModule(result.path)) {
        return { path: PACKAGE_NAME, external: true };
      }
      return { path: result.path };
    });
  },
};

export default defineConfig([
  {
    ...shared,
    entry: {
      index: "src/index.ts",
      tokens: "src/generated/tokens.tsx",
    },
    // The main entry bundles client and server components into one file, so
    // it is marked as a client module as a whole. Server Components that need
    // to *render* KKDS (not just reference it) use the server entry below.
    banner: {
      js: '"use client";',
    },
  },
  {
    ...shared,
    // RSC-safe subset: no "use client" banner. Local client modules are
    // imported from the main entry instead of inlined (see clientBoundary).
    // theme-script has no imports: build tooling can load it without React.
    entry: {
      server: "src/server.ts",
      "theme-script": "src/lib/theme-script.tsx",
    },
    esbuildPlugins: [clientBoundary],
  },
]);
