/**
 * Real accessibility bugs the story tests found, not yet fixed.
 *
 * A story that hits one sets `parameters: knownA11yIssue("…")`. That switches
 * its axe check from "error" to "todo", so the violations still appear in the
 * Accessibility panel and the test output, but don't fail CI. Remove the
 * parameter (and the entry here) in the change that fixes the bug: the story
 * then fails again if the fix doesn't hold.
 *
 * Never use this to hide a violation that comes from the story itself.
 */
export const KNOWN_A11Y_ISSUES = {
  "dark-muted-on-input":
    "Dark theme: text-muted-foreground on the input fill (dark:bg-input/30) is 4.1:1, below 4.5:1 (Select placeholder, InputGroupText).",
  "dark-accent-highlight":
    "Dark theme: accent-foreground on accent (#f5eee6 on #cc5936) is 3.61:1, below 4.5:1 (highlighted DropdownMenu, Select, Combobox items).",
  "select-separator-in-listbox":
    'SelectSeparator renders role="separator" inside the listbox (axe aria-required-children).',
  "combobox-hidden-focusable-trigger":
    "Open Combobox: Base UI marks the inline-end InputGroupAddon aria-hidden while its trigger button stays focusable (axe aria-hidden-focus).",
  "toast-high-priority-hidden-focusable":
    'priority: "high" toasts are aria-hidden but keep tabIndex 0 (Base UI 1.6.0 ToastRoot; axe aria-hidden-focus).',
} as const;

export type KnownA11yIssue = keyof typeof KNOWN_A11Y_ISSUES;

export function knownA11yIssue(...issues: KnownA11yIssue[]) {
  return {
    a11y: { test: "todo" as const },
    knownA11yIssues: issues.map((id) => KNOWN_A11Y_ISSUES[id]),
  };
}
