import { ThemeToggle, useTheme } from "@sverg84/kkds-web";
import { DocBlock, Row } from "../parts";

function CurrentTheme() {
  const { theme, resolvedTheme, systemTheme } = useTheme();
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-muted-foreground">Preference</dt>
      <dd>{theme ?? "—"}</dd>
      <dt className="text-muted-foreground">Applied</dt>
      <dd>{resolvedTheme ?? "—"}</dd>
      <dt className="text-muted-foreground">System</dt>
      <dd>{systemTheme ?? "—"}</dd>
    </dl>
  );
}

export function ThemeToggleDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Lets people choose Light, Dark, or follow their device (System). The choice persists across visits and tabs."
        whenToUse={[
          "Once per app, in the global header or settings",
          "Any surface that uses the KKDS stylesheet",
        ]}
        whenNotToUse={[
          "Per-section theming — the theme applies to the whole document",
          "Branching markup on the theme — use dark: classes so server and client render the same",
        ]}
        composition="Render ThemeScript in <head> and add suppressHydrationWarning to <html>; wrap the app in ThemeProvider; place ThemeToggle in the header. useTheme() returns { theme, resolvedTheme, systemTheme, setTheme }, all undefined until hydrated."
        accessibility="An icon button with an accessible name (default 'Color theme') that opens a menu of three radio items; the current choice is announced as checked. Arrow keys move between options, Enter or Space selects, Escape closes and returns focus. Each theme sets color-scheme, so native controls and scrollbars match, and both palettes meet WCAG AA contrast."
        example={`// app/layout.tsx
import { ThemeProvider, ThemeScript, ThemeToggle } from "@sverg84/kkds-web/server";

<html lang="en" suppressHydrationWarning>
  <head><ThemeScript /></head>
  <body>
    <ThemeProvider>
      <header><ThemeToggle /></header>
      {children}
    </ThemeProvider>
  </body>
</html>`}
      />
      <div className="space-y-4 rounded-xl border bg-card p-6">
        <Row label="Toggle">
          <ThemeToggle align="start" />
        </Row>
        <Row label="useTheme()">
          <CurrentTheme />
        </Row>
      </div>
    </div>
  );
}
