import { Flame, Timer, Users } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface RecipeMetadataProps {
  /** Preparation time label, e.g. "15 min". */
  prepTime?: string | null;
  /** Cooking time label, e.g. "30 min". */
  cookTime?: string | null;
  /** Servings count or label, e.g. 4 or "4 servings". */
  servings?: string | number | null;
  /** Machine-readable prep duration (ISO 8601, e.g. `"PT15M"`) for `<time dateTime>`. */
  prepDateTime?: string;
  /** Machine-readable cook duration (ISO 8601, e.g. `"PT1H30M"`) for `<time dateTime>`. */
  cookDateTime?: string;
  className?: string;
}

/**
 * RecipeMetadata
 *
 * A compact horizontal row of recipe timing and serving information, each item
 * accompanied by an appropriate icon. Appears on both the recipe card footer and
 * the recipe detail page, ensuring a consistent visual vocabulary for
 * time-at-a-glance information.
 *
 * **When to use:** Anywhere recipe timing or yield information is displayed inline.
 *
 * **When not to use:** Full nutritional data panels or detailed recipe breakdowns
 * — those are application-level UI, not this component.
 *
 * **Composition:** Combine with RecipeCard (in the footer) or place beneath
 * RecipeAuthor on a detail page.
 *
 * **Accessibility:** Rendered as a description list (`<dl>`) so each value is
 * paired with its label ("Prep", "Cook", "Servings"). Icons are decorative and
 * differ per item so the row does not rely on one repeated glyph.
 *
 * **RSC compatible:** Yes.
 */
export function RecipeMetadata({
  prepTime,
  cookTime,
  servings,
  prepDateTime,
  cookDateTime,
  className,
}: RecipeMetadataProps) {
  const hasServings = servings != null && servings !== '';
  if (!prepTime && !cookTime && !hasServings) return null;

  return (
    <dl
      data-slot="recipe-metadata"
      className={cn(
        'flex flex-wrap items-center gap-4 text-sm text-muted-foreground',
        className,
      )}
    >
      {prepTime && (
        <div className="flex items-center gap-1">
          <dt className="flex items-center gap-1">
            <Timer className="size-4 shrink-0" aria-hidden="true" />
            Prep:
          </dt>
          <dd>
            {prepDateTime ? (
              <time dateTime={prepDateTime}>{prepTime}</time>
            ) : (
              prepTime
            )}
          </dd>
        </div>
      )}
      {cookTime && (
        <div className="flex items-center gap-1">
          <dt className="flex items-center gap-1">
            <Flame className="size-4 shrink-0" aria-hidden="true" />
            Cook:
          </dt>
          <dd>
            {cookDateTime ? (
              <time dateTime={cookDateTime}>{cookTime}</time>
            ) : (
              cookTime
            )}
          </dd>
        </div>
      )}
      {hasServings && (
        <div className="flex items-center gap-1">
          <dt className="flex items-center">
            <Users className="size-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">Servings</span>
          </dt>
          <dd>
            {typeof servings === 'number'
              ? `${servings} ${servings === 1 ? 'serving' : 'servings'}`
              : servings}
          </dd>
        </div>
      )}
    </dl>
  );
}
