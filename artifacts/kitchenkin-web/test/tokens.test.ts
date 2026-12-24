// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * WCAG 2.2 contrast checks for the generated theme (src/index.css).
 *
 * jsdom cannot compute colours, so axe's color-contrast rule is off in the
 * component tests. This test covers the same ground at the source: every
 * text/surface pairing the components use, plus 3:1 non-text contrast for
 * control borders and the focus ring.
 */

const css = readFileSync(
  fileURLToPath(new URL("../src/index.css", import.meta.url)),
  "utf8",
);

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No ${selector} block in index.css`);
  return css.slice(start, css.indexOf("}", start));
}

function hslVar(scope: string, name: string): [number, number, number] {
  const match = block(scope).match(
    new RegExp(`--${name}:\\s*([\\d.]+) ([\\d.]+)% ([\\d.]+)%;`),
  );
  if (!match) throw new Error(`--${name} not found in ${scope}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function hslToRgb([h, s, l]: [number, number, number]): number[] {
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) =>
    light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)];
}

function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((v) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  ) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg: number[], bg: number[]): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function contrast(scope: string, fg: string, bg: string): number {
  return ratio(hslToRgb(hslVar(scope, fg)), hslToRgb(hslVar(scope, bg)));
}

/** `overlay` at `alpha` composited over `base`, like `bg-input/30` on a page. */
function over(
  scope: string,
  overlay: string,
  alpha: number,
  base: string,
): number[] {
  const top = hslToRgb(hslVar(scope, overlay));
  const bottom = hslToRgb(hslVar(scope, base));
  return top.map((v, i) => v * alpha + bottom[i]! * (1 - alpha));
}

const TEXT = 4.5;
const NON_TEXT = 3;

/** [foreground, background, minimum ratio, where it is used] */
const PAIRS: Array<[string, string, number, string]> = [
  ["foreground", "background", TEXT, "body text"],
  ["foreground", "card", TEXT, "card text"],
  ["muted-foreground", "background", TEXT, "secondary text"],
  ["muted-foreground", "card", TEXT, "secondary text on cards"],
  ["muted-foreground", "muted", TEXT, "secondary text on muted surfaces"],
  ["primary-foreground", "primary", TEXT, "primary buttons"],
  [
    "secondary-foreground",
    "secondary",
    TEXT,
    "secondary buttons, category badges",
  ],
  ["destructive-foreground", "destructive", TEXT, "destructive buttons"],
  [
    "accent-foreground",
    "accent",
    TEXT,
    "highlighted menu, select, and combobox items",
  ],
  ["popover-foreground", "popover", TEXT, "menu and listbox text"],
  [
    "muted-foreground",
    "popover",
    TEXT,
    "group labels and shortcuts in popovers",
  ],
  ["destructive-text", "background", TEXT, "field errors, destructive alerts"],
  ["destructive-text", "card", TEXT, "errors on cards and popovers"],
  ["primary-text", "background", TEXT, "link buttons, toast actions"],
  ["input", "background", NON_TEXT, "form control borders (WCAG 1.4.11)"],
  ["input", "card", NON_TEXT, "form control borders on cards"],
  ["ring", "background", NON_TEXT, "focus indicator"],
];

describe.each([
  ["light", ":root"],
  ["dark", ".dark"],
])("%s theme contrast", (_theme, scope) => {
  it.each(PAIRS)("%s on %s ≥ %s:1 (%s)", (fg, bg, minimum) => {
    expect(contrast(scope, fg, bg)).toBeGreaterThanOrEqual(minimum);
  });
});

/**
 * Dark-theme form controls fill with `dark:bg-input/30`, so their placeholder
 * and addon text (muted-foreground) sits on a composite, not a token. The
 * light theme leaves controls transparent, which the pairs above cover.
 */
describe("dark theme input fill", () => {
  it.each([
    ["background", "a field on the page"],
    ["card", "a field on a card, or a combobox search field in a popover"],
  ])("muted-foreground on input/30 over %s ≥ 4.5:1 (%s)", (base) => {
    const fill = over(".dark", "input", 0.3, base);
    expect(
      ratio(hslToRgb(hslVar(".dark", "muted-foreground")), fill),
    ).toBeGreaterThanOrEqual(TEXT);
    expect(
      ratio(hslToRgb(hslVar(".dark", "foreground")), fill),
    ).toBeGreaterThanOrEqual(TEXT);
  });
});

describe.each([
  ["light", ":root"],
  ["dark", ".dark"],
])("%s theme color-scheme", (theme, scope) => {
  it(`declares color-scheme: ${theme} so native controls match`, () => {
    expect(block(scope)).toMatch(new RegExp(`color-scheme:\\s*${theme};`));
  });
});
