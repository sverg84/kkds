/* GENERATED FROM tokens.json — DO NOT EDIT. */
export const tokens = {
  "color": {
    "light": {
      "background": "#f4f5e4",
      "foreground": "#6b4226",
      "border": "#e5e5e5",
      "card": "#f4f5e4",
      "cardForeground": "#6b4226",
      "popover": "#f4f5e4",
      "popoverForeground": "#6b4226",
      "primary": "#ff7b54",
      "primaryForeground": "#3d2412",
      "secondary": "#f4a261",
      "secondaryForeground": "#3d2412",
      "muted": "#e8e9d6",
      "mutedForeground": "#7a5a45",
      "accent": "#e76f51",
      "accentForeground": "#3d2412",
      "destructive": "#c8000a",
      "destructiveForeground": "#fff5f0",
      "destructiveText": "#c8000a",
      "primaryText": "#a83f1c",
      "input": "#94796a",
      "ring": "#7a5c45",
      "chart1": "#f54900",
      "chart2": "#009689",
      "chart3": "#104e64",
      "chart4": "#ffb900",
      "chart5": "#fe9a00",
      "sidebar": "#fafafa",
      "sidebarForeground": "#252525",
      "sidebarBorder": "#e5e5e5",
      "sidebarPrimary": "#353535",
      "sidebarPrimaryForeground": "#fafafa",
      "sidebarAccent": "#f5f5f5",
      "sidebarAccentForeground": "#353535",
      "sidebarRing": "#a1a1a1"
    },
    "dark": {
      "background": "#1c1208",
      "foreground": "#f5eee6",
      "border": "#3a2614",
      "card": "#241a0d",
      "cardForeground": "#f5eee6",
      "popover": "#241a0d",
      "popoverForeground": "#f5eee6",
      "primary": "#ff8b66",
      "primaryForeground": "#1c1208",
      "secondary": "#3a2614",
      "secondaryForeground": "#f5eee6",
      "muted": "#2d1e0f",
      "mutedForeground": "#b8997c",
      "accent": "#b0482a",
      "accentForeground": "#f5eee6",
      "destructive": "#b83028",
      "destructiveForeground": "#f5eee6",
      "destructiveText": "#ff6b5e",
      "primaryText": "#ff8b66",
      "input": "#806a55",
      "ring": "#ff8b66",
      "chart1": "#ff7b54",
      "chart2": "#3dbcab",
      "chart3": "#5b8fbf",
      "chart4": "#f4c842",
      "chart5": "#f4a83c",
      "sidebar": "#1c1208",
      "sidebarForeground": "#f5eee6",
      "sidebarBorder": "#3a2614",
      "sidebarPrimary": "#ff8b66",
      "sidebarPrimaryForeground": "#1c1208",
      "sidebarAccent": "#2d1e0f",
      "sidebarAccentForeground": "#f5eee6",
      "sidebarRing": "#ff8b66"
    }
  },
  "fontFamily": {
    "sans": [
      "Quicksand",
      "ui-sans-serif",
      "system-ui",
      "sans-serif"
    ],
    "serif": [
      "Georgia",
      "Times New Roman",
      "serif"
    ],
    "mono": [
      "ui-monospace",
      "SFMono-Regular",
      "Menlo",
      "Monaco",
      "Consolas",
      "Liberation Mono",
      "Courier New",
      "monospace"
    ]
  },
  "radius": "0.625rem",
  "spacing": "0.25rem",
  "motion": {
    "duration": {
      "instant": "50ms",
      "fast": "100ms",
      "normal": "200ms",
      "slow": "350ms",
      "deliberate": "500ms",
      "skeleton": "1500ms"
    },
    "easing": {
      "standard": "cubic-bezier(0.4, 0, 0.2, 1)",
      "enter": "cubic-bezier(0, 0, 0.2, 1)",
      "exit": "cubic-bezier(0.4, 0, 1, 1)",
      "spring": "cubic-bezier(0.175, 0.885, 0.32, 1.275)"
    }
  }
} as const;

export type Tokens = typeof tokens;

/**
 * The same tokens as numbers, for React Native: sizes in density-independent
 * pixels (1rem = 16), durations in milliseconds, and easing as cubic-bezier
 * control points `[x1, y1, x2, y2]`. Colors stay in `tokens.color`.
 */
export const nativeTokens = {
  "radius": {
    "sm": 6,
    "md": 8,
    "lg": 10,
    "xl": 14,
    "full": 9999
  },
  "spacing": 4,
  "fontSize": {
    "xs": 12,
    "sm": 14,
    "base": 16,
    "lg": 18,
    "xl": 20,
    "2xl": 24,
    "3xl": 30
  },
  "lineHeight": {
    "xs": 16,
    "sm": 20,
    "base": 24,
    "lg": 28,
    "xl": 28,
    "2xl": 32,
    "3xl": 36
  },
  "fontWeight": {
    "normal": 400,
    "medium": 500,
    "semibold": 600,
    "bold": 700
  },
  "motion": {
    "duration": {
      "instant": 50,
      "fast": 100,
      "normal": 200,
      "slow": 350,
      "deliberate": 500,
      "skeleton": 1500
    },
    "easing": {
      "standard": [
        0.4,
        0,
        0.2,
        1
      ],
      "enter": [
        0,
        0,
        0.2,
        1
      ],
      "exit": [
        0.4,
        0,
        1,
        1
      ],
      "spring": [
        0.175,
        0.885,
        0.32,
        1.275
      ]
    }
  }
} as const;

export type NativeTokens = typeof nativeTokens;

export default tokens;
