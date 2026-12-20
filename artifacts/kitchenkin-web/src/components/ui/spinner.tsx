import { cn } from "#lib/utils";
import { Loader2Icon } from "lucide-react";

const spinnerSizeClass = {
  sm: "size-3",
  default: "size-4",
  lg: "size-6",
} as const;

export type SpinnerSize = keyof typeof spinnerSizeClass;

export type SpinnerProps = React.ComponentProps<"svg"> & {
  size?: SpinnerSize;
  /** Accessible name announced to assistive tech. Ignored when `decorative`. */
  label?: string;
  /**
   * Hide the spinner from assistive tech entirely. Use when the surrounding
   * control already communicates the busy state (e.g. `Button loading`, which
   * sets `aria-busy` and keeps its own label) so the name is not doubled.
   */
  decorative?: boolean;
};

/**
 * Spinner — indeterminate loading indicator.
 *
 * Renders a `role="status"` wrapper with visually hidden `label` text
 * (default `"Loading"`) so screen readers announce it politely; the icon itself
 * is `aria-hidden`. Pass `decorative` inside controls that already convey the
 * busy state. `className` and SVG props apply to the icon.
 *
 * Prefer `size` over ad-hoc width/height classes unless a one-off scale is needed.
 */
function Spinner({
  className,
  size = "default",
  label = "Loading",
  decorative = false,
  ...props
}: SpinnerProps) {
  const icon = (
    <Loader2Icon
      data-slot={decorative ? "spinner" : "spinner-icon"}
      aria-hidden="true"
      focusable="false"
      className={cn(
        "animate-spin motion-reduce:animate-none",
        spinnerSizeClass[size],
        className,
      )}
      {...props}
    />
  );

  if (decorative) return icon;

  return (
    <span data-slot="spinner" role="status" className="inline-flex">
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export { Spinner };
