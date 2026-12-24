import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as client from "../src";
import * as server from "../src/server";
import { expectNoAxeViolations } from "./axe";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = resolve(root, "src");

const CLIENT_DIRECTIVE = /^\s*["']use client["']/;
// Client-only React APIs: calls (`useState(`, `React.useRef<…>(`) and imports
// of Base UI's useRender, which merges refs with useRef.
const CLIENT_ONLY_CALL =
  /\b(useState|useReducer|useEffect|useLayoutEffect|useInsertionEffect|useRef|useContext|createContext|useImperativeHandle|useSyncExternalStore|useTransition|useOptimistic|useActionState|useDeferredValue|useRender)\s*[(<]/;
const VALUE_IMPORT_OF_USE_RENDER =
  /import\s+\{[^}]*\buseRender\b[^}]*\}\s+from\s+["']@base-ui\/react\/use-render["']/;

function resolveLocal(from: string, specifier: string): string {
  // "#lib/utils" → src/lib/utils (tsconfig paths); "./x" → relative.
  const base = specifier.startsWith("#")
    ? resolve(src, specifier.slice(1))
    : resolve(dirname(from), specifier);
  const candidates = [
    `${base}.ts`,
    `${base}.tsx`,
    `${base}/index.ts`,
    `${base}/index.tsx`,
    base,
  ];
  const found = candidates.find(
    (path) => existsSync(path) && statSync(path).isFile(),
  );
  if (!found) throw new Error(`Cannot resolve ${specifier} from ${from}`);
  return found;
}

/** Local modules reachable from `entry` without crossing a "use client" file. */
function serverGraph(entry: string) {
  const serverModules = new Set<string>();
  const clientBoundaries = new Set<string>();
  const queue = [entry];
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (serverModules.has(file) || clientBoundaries.has(file)) continue;
    const code = readFileSync(file, "utf8");
    if (CLIENT_DIRECTIVE.test(code)) {
      clientBoundaries.add(file);
      continue;
    }
    serverModules.add(file);
    for (const match of code.matchAll(
      /(?:import|export)\s+(?!type\b)[^"';]*?from\s+["']([.#][^"']+)["']/g,
    )) {
      queue.push(resolveLocal(file, match[1]));
    }
  }
  return { serverModules, clientBoundaries };
}

const stripComments = (code: string) =>
  code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("@sverg84/kkds-web/server", () => {
  const { serverModules, clientBoundaries } = serverGraph(
    resolve(src, "server.ts"),
  );

  it("reaches only modules without client-only React APIs", () => {
    const offenders = [...serverModules].flatMap((file) => {
      const code = stripComments(readFileSync(file, "utf8"));
      const hit =
        code.match(CLIENT_ONLY_CALL)?.[0] ??
        code.match(VALUE_IMPORT_OF_USE_RENDER)?.[0];
      return hit ? [`${file.replace(`${root}/`, "")}: ${hit}`] : [];
    });
    expect(offenders).toEqual([]);
    // Sanity: the walk found the composites and stopped at client primitives.
    expect([...serverModules].some((f) => f.endsWith("recipe-card.tsx"))).toBe(
      true,
    );
    expect([...clientBoundaries].some((f) => f.endsWith("checkbox.tsx"))).toBe(
      true,
    );
  });

  it("exports a subset of the main entry, and is declared in package.json", () => {
    const missing = Object.keys(server).filter((name) => !(name in client));
    expect(missing).toEqual([]);
    expect(server).toHaveProperty("RecipeCard");
    expect(server).toHaveProperty("ButtonLink");
    expect(server).toHaveProperty("isDietaryTag");
    expect(server).not.toHaveProperty("FavoriteButton");
    // Theme setup: ThemeScript renders on the server; the provider and toggle
    // are client references to the main entry; the hook stays client-only.
    expect(server).toHaveProperty("ThemeScript");
    expect(server.ThemeProvider).toBe(client.ThemeProvider);
    expect(server.ThemeToggle).toBe(client.ThemeToggle);
    expect(server).not.toHaveProperty("useTheme");

    const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
    expect(pkg.exports["./server"]).toEqual({
      types: "./dist/server.d.ts",
      import: "./dist/server.js",
      require: "./dist/server.cjs",
    });
    expect(pkg.exports["./theme-script"]).toEqual({
      types: "./dist/theme-script.d.ts",
      import: "./dist/theme-script.js",
      require: "./dist/theme-script.cjs",
    });
  });

  it("renders server-safe components that compose with render props", async () => {
    const { RecipeCard, Badge, CardTitle, Card, EmptyTitle, Empty } = server;
    const { container } = render(
      <>
        <RecipeCard
          id="1"
          title="Carbonara"
          href="/r/1"
          renderLink={({ href, ...props }) => (
            <a href={href} data-router-link="" {...props} />
          )}
        />
        <Card>
          <CardTitle render={<h2 />}>Card heading</CardTitle>
          <Badge variant="secondary">New</Badge>
        </Card>
        <Empty>
          <EmptyTitle render={<h2 />}>Nothing here</EmptyTitle>
        </Empty>
      </>,
    );
    expect(screen.getByRole("link", { name: "Carbonara" })).toHaveAttribute(
      "data-router-link",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Card heading" }),
    ).toHaveAttribute("data-slot", "card-title");
    expect(screen.getByText("New")).toHaveAttribute(
      "data-variant",
      "secondary",
    );
    expect(
      screen.getByRole("heading", { name: "Nothing here" }),
    ).toHaveAttribute("data-slot", "empty-title");
    await expectNoAxeViolations(container);
  });
});
