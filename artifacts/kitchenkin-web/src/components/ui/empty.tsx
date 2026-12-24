import { mergeProps } from "@base-ui/react/merge-props";
import type { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "#lib/utils";
import { renderSlot } from "#lib/render-slot";

/**
 * Empty — compound empty-state layout.
 *
 * Compose with EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, and
 * EmptyContent. Prefer this over inventing one-off “no results” cards.
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-lg border-dashed p-12 text-center text-balance",
        className,
      )}
      {...props}
    />
  );
}

/** Groups media, title, and description above the action area. */
function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
      {...props}
    />
  );
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

/** Optional illustration or icon above the title (`variant="icon"` for muted tile). */
function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant, className }))}
      {...props}
    />
  );
}

/**
 * Primary empty-state title. Renders a `<div>` by default; pass
 * `render={<h2 />}` (matching the page outline) when the empty state replaces
 * a section's content, so screen-reader users can find it by heading.
 */
function EmptyTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return renderSlot(
    "div",
    render,
    mergeProps<"div">(
      { className: cn("text-lg font-medium tracking-tight", className) },
      props,
    ),
    { slot: "empty-title" },
  );
}

/** Supporting copy; renders a semantic paragraph. */
function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary-text",
        className,
      )}
      {...props}
    />
  );
}

/** Action area (buttons, links) below the header. */
function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance",
        className,
      )}
      {...props}
    />
  );
}

export {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
};
