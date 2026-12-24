import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  THEME_STORAGE_KEY,
  ThemeProvider,
  ThemeScript,
  ThemeToggle,
  getThemeScript,
  useTheme,
  type ThemePreference,
} from "../src";
import { expectNoAxeViolations } from "./axe";
import { setPrefersDark } from "./color-scheme";

const root = document.documentElement;

function resetDocument() {
  window.localStorage.clear();
  root.className = "";
  root.removeAttribute("style");
  setPrefersDark(false);
}

beforeEach(resetDocument);
afterEach(resetDocument);

function ThemeProbe() {
  const { theme, resolvedTheme, systemTheme } = useTheme();
  return (
    <output>
      {`${theme ?? "?"}/${resolvedTheme ?? "?"}/${systemTheme ?? "?"}`}
    </output>
  );
}

function renderToggle(props: { defaultTheme?: ThemePreference } = {}) {
  return render(
    <ThemeProvider {...props}>
      <ThemeToggle />
      <ThemeProbe />
    </ThemeProvider>,
  );
}

async function openMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Color theme" }));
  return screen.findByRole("menu");
}

describe("ThemeToggle", () => {
  it("is a named button opening Light / Dark / System radio items", async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    const { container } = renderToggle();

    const trigger = screen.getByRole("button", { name: "Color theme" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger.querySelectorAll("svg[aria-hidden='true']")).toHaveLength(2);
    await expectNoAxeViolations(container);

    await openMenu(user);
    const items = screen.getAllByRole("menuitemradio");
    expect(items.map((item) => item.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
    expect(screen.getByRole("menuitemradio", { name: "Dark" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(
      screen.getByRole("menuitemradio", { name: "Light" }),
    ).toHaveAttribute("aria-checked", "false");
    expect(
      screen.getByRole("group", { name: "Color theme" }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });

  it("opens from the keyboard and moves focus with the arrow keys", async () => {
    const user = userEvent.setup();
    renderToggle();

    await user.tab();
    expect(screen.getByRole("button", { name: "Color theme" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{ArrowDown}");
    const focused = document.activeElement;
    expect(focused).toHaveAttribute("role", "menuitemradio");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).not.toBe(focused);
    expect(document.activeElement).toHaveAttribute("role", "menuitemradio");
  });

  it("applies and stores the chosen theme", async () => {
    const user = userEvent.setup();
    renderToggle();
    expect(screen.getByRole("status")).toHaveTextContent("system/light/light");

    await openMenu(user);
    await user.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(root).toHaveClass("dark");
    expect(root.style.colorScheme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(screen.getByRole("status")).toHaveTextContent("dark/dark/light");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());

    await openMenu(user);
    await user.click(screen.getByRole("menuitemradio", { name: "Light" }));
    expect(root).not.toHaveClass("dark");
    expect(root.style.colorScheme).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });
});

describe("ThemeProvider", () => {
  it("follows the OS preference for System, including live changes", () => {
    setPrefersDark(true);
    renderToggle();
    expect(root).toHaveClass("dark");
    expect(screen.getByRole("status")).toHaveTextContent("system/dark/dark");

    act(() => setPrefersDark(false));
    expect(root).not.toHaveClass("dark");
    expect(root.style.colorScheme).toBe("light");
    expect(screen.getByRole("status")).toHaveTextContent("system/light/light");
  });

  it("ignores the OS preference when the user picked a theme", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    setPrefersDark(true);
    renderToggle();
    expect(root).not.toHaveClass("dark");
    expect(screen.getByRole("status")).toHaveTextContent("light/light/dark");
  });

  it("falls back to defaultTheme when the stored value is invalid", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "purple");
    renderToggle({ defaultTheme: "dark" });
    expect(root).toHaveClass("dark");
    expect(screen.getByRole("status")).toHaveTextContent("dark/dark/light");
  });

  it("syncs a change made in another tab", () => {
    renderToggle();
    act(() => {
      window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: THEME_STORAGE_KEY,
          newValue: "dark",
        }),
      );
    });
    expect(root).toHaveClass("dark");
    expect(screen.getByRole("status")).toHaveTextContent("dark/dark/light");
  });

  it("renders an unknown theme on the server", () => {
    const html = renderToString(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>,
    );
    expect(html).toContain("?/?/?");
  });

  it("useTheme throws outside the provider", () => {
    const error = console.error;
    console.error = () => {};
    try {
      expect(() => render(<ThemeProbe />)).toThrow(/ThemeProvider/);
    } finally {
      console.error = error;
    }
  });
});

describe("getThemeScript / ThemeScript", () => {
  const run = (script: string) => new Function(script)();

  it.each([
    ["dark", false, true],
    ["light", true, false],
    ["system", true, true],
    ["system", false, false],
    [null, true, true],
    ["bogus", false, false],
  ] as const)(
    "stored %s with OS dark=%s → dark class %s",
    (stored, osDark, dark) => {
      if (stored) window.localStorage.setItem(THEME_STORAGE_KEY, stored);
      setPrefersDark(osDark);
      run(getThemeScript());
      expect(root.classList.contains("dark")).toBe(dark);
      expect(root.style.colorScheme).toBe(dark ? "dark" : "light");
    },
  );

  it("uses the custom key and default theme", () => {
    run(getThemeScript({ storageKey: "kk", defaultTheme: "dark" }));
    expect(root).toHaveClass("dark");
    window.localStorage.setItem("kk", "light");
    run(getThemeScript({ storageKey: "kk", defaultTheme: "dark" }));
    expect(root).not.toHaveClass("dark");
  });

  it("cannot break out of the script element", () => {
    const script = getThemeScript({
      storageKey: '"</script><script>alert(1)//',
    });
    expect(script).not.toContain("</script>");
    expect(() => run(script)).not.toThrow();
  });

  it("ThemeScript renders an inline blocking script", () => {
    const html = renderToString(<ThemeScript nonce="abc" />);
    expect(html).toMatch(/^<script nonce="abc">\(function\(\)\{/);
    expect(html).not.toMatch(/async|defer|type=/);
  });
});

describe("theme preferences", () => {
  // src/lib/theme-script.tsx keeps its own list so the ./theme-script entry
  // has no imports; it must match the one kkds-mobile uses.
  it("match @sverg84/kkds-common", async () => {
    const { THEMES } = await import("../src/lib/theme-script");
    const { THEME_PREFERENCES } = await import("@sverg84/kkds-common");
    expect([...THEMES]).toEqual([...THEME_PREFERENCES]);
  });
});
