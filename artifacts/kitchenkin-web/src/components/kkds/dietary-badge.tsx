import { Leaf } from "lucide-react";
import { dietaryLabel, dietaryMeta } from "@sverg84/kkds-common";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

export interface DietaryBadgeProps {
  /**
   * Dietary tag, e.g. `"VEGAN"`, `"GLUTEN_FREE"`, or `"GlutenFree"`.
   * Any casing is normalised for display (`"GLUTEN_FREE"` → "Gluten free").
   */
  tag: string;
  className?: string;
}

/**
 * DietaryBadge
 *
 * An outline badge with a leaf icon marking what a recipe is *suitable for* or
 * *free from* — Vegan, Vegetarian, Gluten free, Halal. Descriptive rather than
 * cautionary.
 *
 * **When to use:** Diet and free-from labels on recipe cards and detail pages.
 * `RecipeCard` renders known dietary tags in `tags` with this badge
 * automatically.
 *
 * **When not to use:** Allergens the recipe contains — use `AllergenBadge`.
 * Cuisines or meal types — use `CategoryBadge`.
 *
 * **Accessibility:** Text is full-contrast foreground; the icon is decorative,
 * so the label alone carries the meaning. Known tags expose their description
 * as a `title` tooltip.
 *
 * **RSC compatible:** Yes.
 */
export function DietaryBadge({ tag, className }: DietaryBadgeProps) {
  return (
    <Badge
      variant="outline"
      data-slot="dietary-badge"
      title={dietaryMeta(tag)?.description}
      className={cn("gap-1 text-foreground", className)}
    >
      <Leaf
        aria-hidden="true"
        className="size-3 shrink-0 text-muted-foreground"
      />
      {dietaryLabel(tag)}
    </Badge>
  );
}
