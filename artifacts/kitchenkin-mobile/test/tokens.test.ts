import { tokens } from "@sverg84/kkds-common";
import { withAlpha } from "../src";

/**
 * WCAG 2.2 contrast for every color pair the native components draw, from
 * the hex tokens they read. (Jest has no layout or colors, and the Storybook
 * run checks rendered pairs on react-native-web.)
 */

type Role = keyof typeof tokens.color.light;

function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** A hex color with alpha (#rrggbbaa) composited over an opaque one. */
function over(top: string, base: string): [number, number, number] {
  const alpha = top.length === 9 ? Number.parseInt(top.slice(7), 16) / 255 : 1;
  const t = rgb(top);
  const b = rgb(base);
  return [0, 1, 2].map((i) => t[i]! * alpha + b[i]! * (1 - alpha)) as [
    number,
    number,
    number,
  ];
}

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const NON_TEXT = 3;

/** [foreground, background, minimum, where] */
const PAIRS: [Role, Role, number, string][] = [
  ["foreground", "background", TEXT, "Text default tone"],
  ["foreground", "card", TEXT, "text on Card, RecipeCard"],
  ["mutedForeground", "background", TEXT, "Text muted tone, metadata"],
  ["mutedForeground", "card", TEXT, "card descriptions"],
  [
    "mutedForeground",
    "muted",
    TEXT,
    "image placeholder label, Avatar initials",
  ],
  ["primaryText", "background", TEXT, "link buttons, author links, Spinner"],
  ["primaryText", "card", TEXT, "favorited heart, selected Select option"],
  ["destructiveText", "background", TEXT, "field errors"],
  ["destructiveText", "card", TEXT, "destructive Alert"],
  ["primaryForeground", "primary", TEXT, "Button default, checked Checkbox"],
  [
    "secondaryForeground",
    "secondary",
    TEXT,
    "Button secondary, CategoryBadge, TagPicker chips, step numbers",
  ],
  ["destructiveForeground", "destructive", TEXT, "Button destructive"],
  ["popoverForeground", "popover", TEXT, "Dialog text"],
  ["foreground", "muted", TEXT, "selected Tabs item over the muted track"],
  [
    "input",
    "background",
    NON_TEXT,
    "Input, Checkbox, Select and FavoriteButton borders",
  ],
  ["input", "card", NON_TEXT, "borders on cards"],
  ["ring", "background", NON_TEXT, "focused Input border"],
  ["destructiveText", "background", NON_TEXT, "invalid Input border"],
];

describe.each(["light", "dark"] as const)("%s theme", (scheme) => {
  const c = tokens.color[scheme];

  it.each(PAIRS)("%s on %s ≥ %s:1 (%s)", (fg, bg, min) => {
    expect(ratio(rgb(c[fg]), rgb(c[bg]))).toBeGreaterThanOrEqual(min);
  });

  // Inputs and the search bar fill with input at 8% over the page.
  it.each(["foreground", "mutedForeground"] as const)(
    "%s on the input fill ≥ 4.5:1",
    (fg) => {
      const fill = over(withAlpha(c.input, 0.08), c.background);
      expect(ratio(rgb(c[fg]), fill)).toBeGreaterThanOrEqual(TEXT);
    },
  );
});
