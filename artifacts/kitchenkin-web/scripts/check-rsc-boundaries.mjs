// Checks the built bundles keep their React Server Component boundaries:
//   - dist/index.{js,cjs} start with "use client" (the client entry);
//   - dist/server.{js,cjs} do not, call no client-only React APIs, and import
//     only packages known to be server-safe or to carry their own
//     "use client" boundary.
// Runs at the end of build:lib, so a broken boundary fails the build.
import { readFileSync } from "node:fs";

const failures = [];
const read = (file) =>
  readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");
const directive = /^\s*["']use client["'];?/;

for (const file of ["index.js", "index.cjs"]) {
  if (!directive.test(read(file)))
    failures.push(`${file} must start with "use client".`);
}

// Specifiers dist/server.* may import. Each is either platform-neutral, or a
// module whose components carry their own "use client" directive.
const ALLOWED_IMPORTS = new Set([
  "react",
  "react/jsx-runtime",
  "@sverg84/kkds-common",
  "@sverg84/kkds-web", // the "use client" main entry (client islands)
  "clsx",
  "tailwind-merge",
  "class-variance-authority",
  "lucide-react",
  "@base-ui/react/merge-props", // pure function
  "@base-ui/react/button", // Button.mjs is "use client"
  "@base-ui/react/input", // Input.mjs is "use client"
]);

const CLIENT_ONLY =
  /\b(useState|useReducer|useEffect|useLayoutEffect|useInsertionEffect|useRef|useContext|createContext|useImperativeHandle|useSyncExternalStore|useTransition|useOptimistic|useActionState|useDeferredValue|useRender)\b/g;

for (const file of ["server.js", "server.cjs"]) {
  const code = read(file);
  if (directive.test(code))
    failures.push(`${file} must not start with "use client".`);

  const hooks = new Set(code.match(CLIENT_ONLY) ?? []);
  if (hooks.size > 0) {
    failures.push(`${file} uses client-only APIs: ${[...hooks].join(", ")}.`);
  }

  const specifiers = [
    ...code.matchAll(/\bfrom\s*["']([^"']+)["']/g),
    ...code.matchAll(/\brequire\(\s*["']([^"']+)["']\s*\)/g),
  ].map((m) => m[1]);
  for (const spec of new Set(specifiers)) {
    if (!ALLOWED_IMPORTS.has(spec)) {
      failures.push(
        `${file} imports "${spec}". Check it is server-safe or has its own "use client", then add it to ALLOWED_IMPORTS in scripts/check-rsc-boundaries.mjs.`,
      );
    }
  }
}

// dist/theme-script.* is loaded by build tooling (e.g. a Vite config) in
// Node, so it must stay free of imports, React included.
for (const file of ["theme-script.js", "theme-script.cjs"]) {
  const code = read(file);
  if (/\bfrom\s*["']|\brequire\(/.test(code)) {
    failures.push(`${file} must not import anything.`);
  }
}

if (failures.length > 0) {
  console.error(`check-rsc-boundaries: failed\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
console.log('check-rsc-boundaries: index is "use client"; server is RSC-safe.');
