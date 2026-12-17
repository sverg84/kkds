import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "#lib/utils";

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border bg-card px-4 py-3 text-sm has-[>svg]:grid-cols-[--spacing(4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5",
  {
    variants: {
      variant: {
        default:
          "[border-color:var(--badge-outline)] text-card-foreground [&>svg]:text-current",
        destructive:
          "border-destructive-text/60 text-destructive-text [&>svg]:text-current *:data-[slot=alert-description]:text-destructive-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const liveRole = {
  off: undefined,
  polite: "status",
  assertive: "alert",
} as const;

/**
 * Alert — an inline message: notices, banners, and form-level errors.
 *
 * **Live announcements:** `live="off"` (default) is right for messages present
 * when the page loads (banners). Use `live="polite"` (`role="status"`) for
 * messages that appear after an action, and `live="assertive"`
 * (`role="alert"`) only for errors that need immediate attention — e.g. a
 * failed form submission. Mount the Alert with its content when the message
 * appears.
 *
 * **Colour:** the destructive variant also differs by its icon and wording;
 * always pass an icon or a title so meaning does not rest on colour.
 */
function Alert({
  className,
  variant,
  live = "off",
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    live?: keyof typeof liveRole;
  }) {
  return (
    <div
      data-slot="alert"
      role={liveRole[live]}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

/** Short summary line. */
function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("col-start-2 line-clamp-1 min-h-4 font-medium", className)}
      {...props}
    />
  );
}

/** Supporting detail. */
function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed [&_a]:underline [&_a]:underline-offset-4",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription, alertVariants };
