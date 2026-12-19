import { CookingPot, Flame, Timer, Users } from 'lucide-react';
import { formatDuration, toIsoDuration } from '@sverg84/kkds-common';
import { cn } from '../../lib/utils';

export interface RecipeMetadataProps {
  /** Preparation time label, e.g. "15 min". */
  prepTime?: string | null;
  /** Cooking time label, e.g. "30 min". */
  cookTime?: string | null;
  /**
   * Prep time in whole minutes, shown as "1 hr 15 min" with a matching
   * `dateTime`. Takes precedence over `prepTime`. `0` hides the item.
   */
  prepMinutes?: number | null;
  /**
   * Cook time in whole minutes, shown as "1 hr 15 min" with a matching
   * `dateTime`. Takes precedence over `cookTime`. `0` (no cooking) hides the item.
   */
  cookMinutes?: number | null;
  /** Servings count or label, e.g. 4 or "4 servings". */
  servings?: string | number | null;
  /** What the recipe makes, e.g. "24 cookies"; shown as "Makes 24 cookies". */
  yieldLabel?: string | null;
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
/** A minutes prop as display text and `dateTime`, or the string props when it is unset or 0. */
function duration(
  minutes: number | null | undefined,
  text: string | null | undefined,
  dateTime: string | undefined,
): { text: string | null | undefined; dateTime: string | undefined } {
  if (minutes == null) return { text, dateTime };
  if (!(minutes > 0)) return { text: null, dateTime: undefined };
  return { text: formatDuration(minutes), dateTime: toIsoDuration(minutes) };
}

export function RecipeMetadata({
  prepTime: prepTimeText,
  cookTime: cookTimeText,
  prepMinutes,
  cookMinutes,
  servings,
  yieldLabel,
  prepDateTime: prepDateTimeProp,
  cookDateTime: cookDateTimeProp,
  className,
}: RecipeMetadataProps) {
  const { text: prepTime, dateTime: prepDateTime } = duration(
    prepMinutes,
    prepTimeText,
    prepDateTimeProp,
  );
  const { text: cookTime, dateTime: cookDateTime } = duration(
    cookMinutes,
    cookTimeText,
    cookDateTimeProp,
  );
  const yieldText = yieldLabel?.trim();
  const hasServings = servings != null && servings !== '';
  if (!prepTime && !cookTime && !hasServings && !yieldText) return null;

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
      {yieldText && (
        <div className="flex items-center gap-1">
          <dt className="flex items-center gap-1">
            <CookingPot className="size-4 shrink-0" aria-hidden="true" />
            Makes
          </dt>
          <dd>{yieldText}</dd>
        </div>
      )}
    </dl>
  );
}
