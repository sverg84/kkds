import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "#lib/utils";
import { Spinner } from "#components/ui/spinner";

const buttonVariants = cva(
  [
    "relative z-0",
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-md text-sm font-medium transition-colors",
    "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
    "disabled:pointer-events-none disabled:opacity-50",
    // focusableWhenDisabled renders aria-disabled instead of the disabled attribute.
    "aria-disabled:cursor-not-allowed aria-disabled:not-data-loading:opacity-50 data-loading:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    "hover-elevate active-elevate-2",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "border border-primary-border bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/85",
        destructive:
          "border border-destructive-border bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 active:bg-destructive/85",
        outline:
          "border [border-color:var(--button-outline)] shadow-xs hover:bg-muted active:bg-muted/80 active:shadow-none",
        secondary:
          "border border-secondary-border bg-secondary text-secondary-foreground hover:bg-secondary/85 active:bg-secondary/75",
        ghost:
          "border border-transparent hover:bg-accent/40 active:bg-accent/55",
        link: "text-primary-text underline underline-offset-4 hover:decoration-2",
      },
      size: {
        default: "min-h-9 px-4 py-2",
        sm: "min-h-8 rounded-md px-3 text-xs",
        lg: "min-h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /**
     * Shows a decorative spinner, sets `aria-busy`, and disables activation
     * while keeping the button focusable so keyboard and screen-reader users
     * do not lose their place mid-submit.
     */
    loading?: boolean;
    /** Replaces `children` while `loading`, e.g. `"Saving…"`. */
    loadingText?: React.ReactNode;
  };

/**
 * Button — primary action control.
 *
 * **Not for navigation.** `render={<a />}` or `render={<Link />}` gets
 * `role="button"` from Base UI, so screen readers announce the link as a
 * button. Use `ButtonLink` for links that look like buttons. In development,
 * Button warns when `render` is an `<a>` or has an `href`.
 *
 * **Sizes:** `default` (36px), `sm` (32px), `lg` (40px), `icon` (36×36). All
 * exceed the WCAG 2.2 AA 24px target minimum. Icon-only buttons need an
 * `aria-label` (or sr-only text).
 */
function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  loadingText,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  if (process.env.NODE_ENV !== "production") {
    warnIfLink(props.render);
  }
  return (
    <ButtonPrimitive
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <Spinner decorative />}
      {loading && loadingText !== undefined ? loadingText : children}
    </ButtonPrimitive>
  );
}

const warned = new Set<unknown>();

/** Dev-only: Button can't be a link (Base UI adds role="button"). */
function warnIfLink(render: ButtonProps["render"]) {
  if (!React.isValidElement<{ href?: unknown }>(render)) return;
  const isLink = render.type === "a" || render.props.href !== undefined;
  if (!isLink || warned.has(render.type)) return;
  warned.add(render.type);
  console.warn(
    "[kkds] <Button render={…}> was given a link. Base UI gives it " +
      'role="button", so screen readers announce it as a button. ' +
      "Use <ButtonLink> (optionally with render={<YourRouterLink />}) instead.",
  );
}

export { Button, buttonVariants };
