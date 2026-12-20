import { cn } from "#lib/utils";

/**
 * VisuallyHidden — content for assistive tech only.
 *
 * Use for extra context that sighted users get from layout (e.g. "(opens in
 * a new tab)", a table caption). Do not hide focusable controls with it.
 */
function VisuallyHidden({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="visually-hidden"
      className={cn("sr-only", className)}
      {...props}
    />
  );
}

export { VisuallyHidden };
