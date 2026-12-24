import { useId, type ReactNode } from "react";
import { normalizeTagKey } from "@sverg84/kkds-common";
import { AllergenBadge } from "./allergen-badge";
import { cn } from "../../lib/utils";

export type AllergenListHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface AllergenListProps {
  /** Allergens the recipe contains. Duplicates (in any casing) are removed. */
  allergens: readonly string[];
  /** Group name, shown as the heading (or used as the list's label inline). Default: "Contains". */
  title?: string;
  /**
   * - `section` (default): a `<section>` with a visible heading, for detail pages.
   * - `inline`: just the badge list, named by `title` for screen readers. For
   *   compact surfaces such as `RecipeCard`.
   */
  variant?: "section" | "inline";
  /** Heading level for `variant="section"`. Default: 3. */
  headingLevel?: AllergenListHeadingLevel;
  /**
   * Shown when `allergens` is empty, e.g. "No major allergens". When omitted,
   * an empty list renders nothing.
   */
  emptyText?: ReactNode;
  className?: string;
}

/**
 * AllergenList
 *
 * Groups `AllergenBadge`s under a "Contains" name so their safety meaning is
 * clear to everyone, including screen-reader users who cannot see the badge
 * styling.
 *
 * **When to use:** Every place a recipe's allergens are shown.
 *
 * **Accessibility:** `section` renders `<section aria-labelledby>` with a real
 * heading; `inline` renders a `<ul>` named by `title`. Badges are list items so
 * the count is announced.
 *
 * **RSC compatible:** Yes.
 */
export function AllergenList({
  allergens,
  title = "Contains",
  variant = "section",
  headingLevel = 3,
  emptyText,
  className,
}: AllergenListProps) {
  const headingId = useId();

  const unique = [
    ...new Map(allergens.map((a) => [normalizeTagKey(a), a])).values(),
  ];

  const list =
    unique.length > 0 ? (
      <ul
        className="flex flex-wrap gap-1.5"
        aria-label={variant === "inline" ? title : undefined}
      >
        {unique.map((allergen) => (
          <li key={normalizeTagKey(allergen)}>
            <AllergenBadge tag={allergen} />
          </li>
        ))}
      </ul>
    ) : emptyText ? (
      <p className="text-sm text-muted-foreground">{emptyText}</p>
    ) : null;

  if (!list) return null;

  if (variant === "inline") {
    return (
      <div data-slot="allergen-list" className={className}>
        {list}
      </div>
    );
  }

  const Heading = `h${headingLevel}` as const;

  return (
    <section
      data-slot="allergen-list"
      aria-labelledby={headingId}
      className={cn("space-y-1.5", className)}
    >
      <Heading
        id={headingId}
        className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
      >
        {title}
      </Heading>
      {list}
    </section>
  );
}
