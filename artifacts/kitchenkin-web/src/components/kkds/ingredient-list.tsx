import { Fragment, useId, type ReactNode } from "react";
import {
  groupIngredients,
  ingredientQuantity,
  scaleQuantity,
  type RecipeIngredient,
} from "@sverg84/kkds-common";
import { Checkbox } from "../ui/checkbox";
import { TitledSection, type HeadingLevel } from "./section-heading";

export interface IngredientListProps {
  /**
   * The ingredients, in order. Consecutive rows with the same `section` are
   * listed under that heading; rows without one come first, unheaded.
   */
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
  /** Heading level for `title`. Section headings sit one level below it. Default: 2. */
  headingLevel?: HeadingLevel;
  className?: string;
}

function IngredientText({
  ingredient,
  scale,
}: {
  ingredient: RecipeIngredient;
  scale: number;
}) {
  const quantity = ingredientQuantity(ingredient);
  const amount = [
    quantity ? scaleQuantity(quantity, scale) : null,
    ingredient.unit,
  ]
    .filter(Boolean)
    .join(" ");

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
      {ingredient.optional && (
        <span className="text-muted-foreground"> (optional)</span>
      )}
    </span>
  );
}

/**
 * IngredientList
 *
 * The ingredients of a recipe as a list: amount + unit, name, an optional
 * note, and "(optional)" for ingredients the recipe works without. Rows with
 * a `section` are grouped under headings ("For the sauce"). Supports scaling
 * for a different number of servings (ranges like "2-3" scale at both ends)
 * and a checkable "cooking mode".
 *
 * **When to use:** Recipe detail pages and printable views.
 *
 * **When not to use:** Editing ingredients — use `IngredientEditor`.
 *
 * **Accessibility:** A `<ul>` (count announced) inside a `<section>` labelled
 * by its heading when `title` is set. Each ingredient section is its own
 * `<section>` with a real heading one level below `headingLevel`, so it is
 * reachable by heading navigation. "(optional)" is text, not just styling. In `checkable` mode each row is a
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
  const groups = groupIngredients(ingredients);
  const sectionLevel = Math.min(headingLevel + 1, 6) as HeadingLevel;
  const SectionHeading = `h${sectionLevel}` as const;

  let offset = 0;
  const lists = groups.map((group, groupIndex) => {
    const start = offset;
    // oxlint-disable-next-line react/immutability -- a running count, used only while this maps
    offset += group.ingredients.length;
    const list = (
      <ul className="divide-y rounded-lg border">
        {group.ingredients.map((ingredient, i) => {
          const index = start + i;
          return (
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
          );
        })}
      </ul>
    );
    if (group.section === null) {
      return <Fragment key={`group-${groupIndex}`}>{list}</Fragment>;
    }
    const headingId = `${titleId}-section-${groupIndex}`;
    return (
      <section
        key={`group-${groupIndex}`}
        data-slot="ingredient-list-section"
        aria-labelledby={headingId}
        className="space-y-2"
      >
        <SectionHeading
          id={headingId}
          className="text-sm font-semibold text-foreground"
        >
          {group.section}
        </SectionHeading>
        {list}
      </section>
    );
  });

  return (
    <TitledSection
      title={title}
      titleId={titleId}
      headingLevel={headingLevel}
      slot="ingredient-list"
      className={className}
    >
      {groups.length === 0 ? (
        <ul className="divide-y rounded-lg border" />
      ) : groups.length === 1 && groups[0]!.section === null ? (
        lists[0]
      ) : (
        <div className="space-y-4">{lists}</div>
      )}
    </TitledSection>
  );
}
