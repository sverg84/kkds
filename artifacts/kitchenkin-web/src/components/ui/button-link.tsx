import { mergeProps } from "@base-ui/react/merge-props";
import type { useRender } from "@base-ui/react/use-render";
import type { VariantProps } from "class-variance-authority";

import { cn } from "#lib/utils";
import { renderSlot } from "#lib/render-slot";
import { buttonVariants } from "#components/ui/button";

export type ButtonLinkProps = useRender.ComponentProps<"a"> &
  VariantProps<typeof buttonVariants>;

/**
 * ButtonLink — a link that looks like a Button.
 *
 * **When to use:** Navigation with button styling ("Create recipe",
 * "Sign in", "Back to recipes"). Renders a plain `<a>` by default; pass your
 * router's link to keep client-side navigation:
 *
 * ```tsx
 * <ButtonLink render={<NextLink href="/recipes/new" />}>New recipe</ButtonLink>
 * ```
 *
 * **When not to use:** Actions that change something on the page (submit,
 * delete, open a dialog) — use `Button`. Don't use `Button render={<a />}`
 * or `Button render={<Link />}` for navigation: Base UI's Button adds
 * `role="button"`, so screen readers announce the link as a button.
 *
 * **Accessibility:** Keeps the native link role (no `role` attribute), so it
 * is announced as a link, appears in the screen reader's links list, and
 * opens with Enter (not Space). Links can't be disabled; render plain text or
 * a disabled `Button` instead of a link that goes nowhere. Icon-only
 * (`size="icon"`) links need an `aria-label`.
 *
 * **RSC compatible:** Yes. It uses no hooks, so it renders in Server
 * Components, including with `render={<NextLink />}`.
 */
function ButtonLink({
  className,
  variant = "default",
  size = "default",
  render,
  ...props
}: ButtonLinkProps) {
  return renderSlot(
    "a",
    render,
    mergeProps<"a">(
      {
        className: cn(
          buttonVariants({ variant, size }),
          typeof className === "string" ? className : undefined,
        ),
      },
      props,
    ),
    { slot: "button-link" },
  );
}

export { ButtonLink };
