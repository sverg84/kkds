import { useId, type ReactNode } from 'react';
import {
  ingredientQuantity,
  scaleQuantity,
  type RecipeIngredient,
} from '@sverg84/kkds-common';
import { Checkbox } from '../ui/checkbox';
import { cn } from '../../lib/utils';
import { TitledSection, type HeadingLevel } from './section-heading';

export interface IngredientListProps {
  ingredients: readonly RecipeIngredient[];
  /**
   * Multiplier for parseable quantities — e.g. `6 / 4` when cooking for 6 a
   * recipe written for 4. `"1/2"` × 3 renders "1 1/2"; text like "a pinch"
   * is left as written.
   */
  scale?: number;
  /** Lets cooks tick ingredients off while cooking. Each row becomes a labelled checkbox. */
  checkable?: boolean;
  /** Section heading, e.g. "Ingredients". Omit when the page already provides one. */
  title?: ReactNode;
  /** Heading level for `title`. Default: 2. */
  headingLevel?: HeadingLevel;
  className?: string;
}

function IngredientText({ ingredient, scale }: { ingredient: RecipeIngredient; scale: number }) {
  const quantity = ingredientQuantity(ingredient);
  const amount = [quantity ? scaleQuantity(quantity, scale) : null, ingredient.unit]
    .filter(Boolean)
    .join(' ');

  return (
    <span className="min-w-0">
      {/* Spaces live outside the spans: accessible-name computation trims
          each element's text, which would otherwise yield "1/2 cupflour". */}
      {amount && <span className="font-medium tabular-nums">{amount}</span>}
      {amount && " "}
      <span>{ingredient.name}</span>
      {ingredient.note && (
        <span className="text-muted-foreground">, {ingredient.note}</span>
      )}
    </span>
  );
}

/**
 * IngredientList
 *
 * The ingredients of a recipe as a list: amount + unit, name, and an optional
 * note. Supports scaling for a different number of servings and a checkable
 * "cooking mode".
 *
 * **When to use:** Recipe detail pages and printable views.
 *
 * **When not to use:** Editing ingredients — use `IngredientEditor`.
 *
 * **Accessibility:** A `<ul>` (count announced) inside a `<section>` labelled
 * by its heading when `title` is set. In `checkable` mode each row is a
 * `<label>` wrapping a Checkbox, so the whole row is the click target and the
 * ingredient text is the checkbox's name; checked rows are struck through
 * *and* checked, so state is not conveyed by styling alone.
 *
 * **RSC compatible:** Yes. `checkable` renders client Checkbox islands.
 */
export function IngredientList({
  ingredients,
  scale = 1,
  checkable = false,
  title,
  headingLevel = 2,
  className,
}: IngredientListProps) {
  const titleId = useId();

  return (
    <TitledSection
      title={title}
      titleId={titleId}
      headingLevel={headingLevel}
      slot="ingredient-list"
      className={className}
    >
      <ul className="divide-y rounded-lg border">
        {ingredients.map((ingredient, index) => (
          <li
            key={ingredient.id ?? `${ingredient.name}-${index}`}
            className="px-4 py-2.5 text-sm"
          >
            {checkable ? (
              <label className="flex cursor-pointer items-start gap-3 has-data-checked:text-muted-foreground has-data-checked:line-through">
                <Checkbox className="mt-0.5" />
                <IngredientText ingredient={ingredient} scale={scale} />
              </label>
            ) : (
              <IngredientText ingredient={ingredient} scale={scale} />
            )}
          </li>
        ))}
      </ul>
    </TitledSection>
  );
}
