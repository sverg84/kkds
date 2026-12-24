/**
 * Generates src/generated/tokens.ts from tokens.json.
 *
 * tokens.json is the platform-neutral source of truth.
 *
 * Output:
 *   src/generated/tokens.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const tokensPath = join(root, "tokens.json");
const outputDir = join(root, "src", "generated");
const outputPath = join(outputDir, "tokens.ts");

function resolveValue(node, tokens) {
  const value = node?.$value;

  if (
    typeof value === "string" &&
    value.startsWith("{") &&
    value.endsWith("}")
  ) {
    const path = value.slice(1, -1).split(".");
    let current = tokens;

    for (const key of path) {
      current = current?.[key];
    }

    return resolveValue(current, tokens);
  }

  return value;
}

function entries(group, tokens) {
  return Object.fromEntries(
    Object.entries(group)
      .filter(([name]) => !name.startsWith("$"))
      .map(([name, node]) => [name, resolveValue(node, tokens)]),
  );
}

function buildPortable(tokens) {
  return {
    color: {
      light: entries(tokens.color.light, tokens),
      dark: entries(tokens.color.dark, tokens),
    },
    fontFamily: {
      sans: resolveValue(tokens.typography.fontFamily.sans, tokens),
      serif: resolveValue(tokens.typography.fontFamily.serif, tokens),
      mono: resolveValue(tokens.typography.fontFamily.mono, tokens),
    },
    radius: resolveValue(tokens.radius.base, tokens),
    spacing: resolveValue(tokens.spacing.base, tokens),
    motion: {
      duration: entries(tokens.motion.duration, tokens),
      easing: entries(tokens.motion.easing, tokens),
    },
  };
}

/** Root font size the rem values assume, and React Native's dp per CSS px. */
const REM_PX = 16;

/** "0.625rem" → 10, "12px" → 12. Throws on anything else, so a new unit can't slip through. */
export function toDp(value) {
  const match = /^(-?[\d.]+)(rem|px)$/.exec(String(value).trim());
  if (!match) throw new Error(`build-tokens: can't convert "${value}" to dp`);
  const n = Number(match[1]);
  return match[2] === "rem" ? n * REM_PX : n;
}

/** "200ms" → 200. */
export function toMs(value) {
  const match = /^([\d.]+)ms$/.exec(String(value).trim());
  if (!match) throw new Error(`build-tokens: can't convert "${value}" to ms`);
  return Number(match[1]);
}

/** "cubic-bezier(0.4, 0, 0.2, 1)" → [0.4, 0, 0.2, 1]. */
export function toBezier(value) {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(String(value).trim());
  if (!match) throw new Error(`build-tokens: can't parse easing "${value}"`);
  const points = match[1].split(",").map((n) => Number(n.trim()));
  if (points.length !== 4 || points.some(Number.isNaN)) {
    throw new Error(`build-tokens: easing "${value}" needs four numbers`);
  }
  return points;
}

const mapValues = (object, fn) =>
  Object.fromEntries(
    Object.entries(object).map(([key, value]) => [key, fn(value)]),
  );

/**
 * Numbers for React Native, which has no rem, ms strings or CSS easing:
 * sizes in density-independent pixels, durations in ms, easing as bezier
 * control points. The radius steps derive from the base like the web
 * theme's --radius-sm/md/lg/xl.
 */
function buildNative(tokens) {
  const radius = toDp(resolveValue(tokens.radius.base, tokens));
  const typography = tokens.typography;
  return {
    radius: {
      sm: radius - 4,
      md: radius - 2,
      lg: radius,
      xl: radius + 4,
      full: 9999,
    },
    spacing: toDp(resolveValue(tokens.spacing.base, tokens)),
    fontSize: mapValues(entries(typography.fontSize, tokens), toDp),
    lineHeight: mapValues(entries(typography.lineHeight, tokens), toDp),
    fontWeight: entries(typography.fontWeight, tokens),
    motion: {
      duration: mapValues(entries(tokens.motion.duration, tokens), toMs),
      easing: mapValues(entries(tokens.motion.easing, tokens), toBezier),
    },
  };
}

function buildTs(portable, native) {
  return `/* GENERATED FROM tokens.json — DO NOT EDIT. */
export const tokens = ${JSON.stringify(portable, null, 2)} as const;

export type Tokens = typeof tokens;

/**
 * The same tokens as numbers, for React Native: sizes in density-independent
 * pixels (1rem = 16), durations in milliseconds, and easing as cubic-bezier
 * control points \`[x1, y1, x2, y2]\`. Colors stay in \`tokens.color\`.
 */
export const nativeTokens = ${JSON.stringify(native, null, 2)} as const;

export type NativeTokens = typeof nativeTokens;

export default tokens;
`;
}

export function buildTokens() {
  const rawTokens = JSON.parse(readFileSync(tokensPath, "utf8"));
  const portable = buildPortable(rawTokens);
  const native = buildNative(rawTokens);

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, buildTs(portable, native));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  buildTokens();
  process.stdout.write("Generated src/generated/tokens.ts\n");
}
