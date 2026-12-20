import axe from "axe-core";
import { expect } from "vitest";

/**
 * Runs axe-core on a rendered container and fails with readable messages.
 *
 * `color-contrast` is disabled: jsdom has no layout or computed colours, so
 * axe cannot evaluate it. Token contrast is covered by `tokens.test.ts`.
 * `region` is disabled because components render outside page landmarks in
 * isolation.
 */
export async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
    },
  });

  const messages = results.violations.flatMap((violation) =>
    violation.nodes.map(
      (node) =>
        `${violation.id}: ${violation.help}\n  ${node.target.join(" ")}\n  ${node.failureSummary ?? ""}`,
    ),
  );

  expect(messages, messages.join("\n\n")).toEqual([]);
}
