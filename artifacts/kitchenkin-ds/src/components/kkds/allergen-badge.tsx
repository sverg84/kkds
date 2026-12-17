import { TriangleAlert } from 'lucide-react';
import { allergenLabel, allergenMeta } from '@sverg84/kkds-common';
import { Badge } from '../ui/badge';
import { cn } from '../../lib/utils';

export interface AllergenBadgeProps {
  /**
   * Allergen the recipe contains, e.g. `"DAIRY"`, `"TREE_NUTS"`, or
   * KitchenKin's `"TreeNuts"`. Any casing is normalised for display
   * (`"TreeNuts"` → "Tree nuts").
   */
  tag?: string;
  /** @deprecated Use `tag`. Kept for backward compatibility. */
  label?: string;
  className?: string;
}

/**
 * AllergenBadge
 *
 * An outline badge with a warning icon marking an allergen the recipe
 * *contains* — Dairy, Eggs, Tree nuts, and so on. The icon plus the outline
 * treatment keep it distinct from `CategoryBadge` (filled) and `DietaryBadge`
 * (leaf icon) without relying on colour alone.
 *
 * **When to use:** Allergen information on recipe cards and detail pages.
 * Prefer `AllergenList`, which groups badges under a "Contains" heading.
 *
 * **When not to use:** "Free from" or diet labels (Vegan, Gluten free) — use
 * `DietaryBadge`. Categories or cuisines — use `CategoryBadge`.
 *
 * **Accessibility:** Text is full-contrast foreground; the icon is decorative.
 * Known allergens expose their description as a `title` tooltip. Badges need a
 * group name such as "Contains" for screen-reader context — `AllergenList`
 * provides it.
 *
 * **RSC compatible:** Yes.
 */
export function AllergenBadge({ tag, label, className }: AllergenBadgeProps) {
  const raw = tag ?? label ?? '';

  return (
    <Badge
      variant="outline"
      data-slot="allergen-badge"
      title={allergenMeta(raw)?.description}
      className={cn('gap-1 text-foreground', className)}
    >
      <TriangleAlert
        aria-hidden="true"
        className="size-3 shrink-0 text-destructive-text"
      />
      {allergenLabel(raw)}
    </Badge>
  );
}
