"use client";

import * as React from "react";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";

export interface LoadMoreProps {
  /** Fetch the next page. */
  onLoadMore: () => void;
  /** Whether another page exists. When false, `endMessage` renders instead of the button. */
  hasMore: boolean;
  /** A page is being fetched. */
  loading?: boolean;
  /**
   * Also load automatically when the button scrolls into view (infinite
   * scroll). The button stays as the keyboard and assistive-tech path.
   */
  autoLoad?: boolean;
  /**
   * Announced politely after each page, e.g. "Loaded 12 more recipes".
   * Update it when new results arrive.
   */
  statusMessage?: string;
  /** Button text. Default: "Load more recipes". */
  label?: string;
  /** Button text while loading. Default: "Loading…". */
  loadingLabel?: string;
  /** Shown when `hasMore` is false, e.g. "You've seen every recipe". */
  endMessage?: React.ReactNode;
  className?: string;
}

/**
 * LoadMore
 *
 * The continuation control for paged recipe lists, with optional infinite
 * scroll.
 *
 * **Accessibility:**
 * - Infinite scroll alone is unreachable for keyboard users (the footer
 *   recedes as items load) and silent for screen readers. LoadMore keeps a
 *   real button in the tab order and announces each page through a polite
 *   live region (`statusMessage`).
 * - Focus stays on the button after loading, so keyboard users continue
 *   from where they were; new items render above it in reading order. After
 *   the last page, focus moves to the end message rather than being lost.
 * - The button uses `Button loading`, staying focusable with `aria-busy`.
 *
 * **`"use client"` boundary:** Required.
 */
export function LoadMore({
  onLoadMore,
  hasMore,
  loading = false,
  autoLoad = false,
  statusMessage,
  label = "Load more recipes",
  loadingLabel = "Loading…",
  endMessage,
  className,
}: LoadMoreProps) {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const endRef = React.useRef<HTMLDivElement>(null);
  const restoreFocusRef = React.useRef(false);
  const loadRef = React.useRef(onLoadMore);
  // oxlint-disable-next-line react/refs -- the observer calls the latest handler
  loadRef.current = onLoadMore;

  // When the last page arrives the button unmounts. Check during the render
  // that removes it (it is still in the DOM and focused) — by the time an
  // effect runs, removal has already moved focus to <body>.
  /* oxlint-disable react/refs */
  if (
    !hasMore &&
    typeof document !== "undefined" &&
    buttonRef.current !== null &&
    buttonRef.current === document.activeElement
  ) {
    restoreFocusRef.current = true;
  }
  /* oxlint-enable react/refs */

  React.useEffect(() => {
    if (!hasMore && restoreFocusRef.current) {
      restoreFocusRef.current = false;
      endRef.current?.focus();
    }
  }, [hasMore]);

  React.useEffect(() => {
    const node = buttonRef.current;
    if (!autoLoad || !hasMore || loading || !node) return;
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadRef.current();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoLoad, hasMore, loading]);

  return (
    <div
      data-slot="load-more"
      className={cn("flex flex-col items-center gap-2 py-4", className)}
    >
      {hasMore ? (
        <Button
          ref={buttonRef}
          variant="outline"
          loading={loading}
          loadingText={loadingLabel}
          onClick={() => onLoadMore()}
        >
          {label}
        </Button>
      ) : (
        <div ref={endRef} tabIndex={-1} className="rounded-sm outline-none">
          {endMessage && (
            <p className="text-sm text-muted-foreground">{endMessage}</p>
          )}
        </div>
      )}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </span>
    </div>
  );
}
