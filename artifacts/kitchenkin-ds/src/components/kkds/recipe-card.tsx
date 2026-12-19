import { Card, CardContent, CardFooter, CardHeader } from "../ui/card";
import { cn } from "../../lib/utils";
import { RecipeImage, type RecipeImageProps } from "./recipe-image";
import { RecipeMetadata } from "./recipe-metadata";
import { CategoryBadge } from "./category-badge";
import { DietaryBadge } from "./dietary-badge";
import { AllergenList } from "./allergen-list";
import { isDietaryTag } from "@sverg84/kkds-common";

export type RecipeCardHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface RecipeCardLinkRenderProps {
  href: string;
  className: string;
  /** Visually hidden link text when there is no `id` to label by; otherwise empty. */
  children: React.ReactNode;
  "aria-labelledby"?: string;
  "data-slot": "recipe-card-link";
}

export interface RecipeCardProps {
  id?: string;
  /** Recipe title. Displayed as the card heading. */
  title: string;
  /** Short recipe description. Clamped to 2 lines. */
  description?: string | null;
  /** URL of the food photograph. Falls back to a branded placeholder. */
  imageUrl?: string | null;
  /**
   * Category and dietary labels, e.g. `["Italian", "Weeknight", "VEGAN"]`.
   * Known dietary tags render as DietaryBadge; everything else as CategoryBadge.
   */
  tags?: string[];
  /**
   * Allergens the recipe contains, e.g. `["Dairy", "TREE_NUTS"]`. Rendered as
   * AllergenBadges via `AllergenList` (inline, named "Contains").
   */
  allergens?: string[];
  /**
   * Heading level for the title. Match the page outline: `2` when cards sit
   * directly under the page `h1`, `3` (default) under a section `h2`.
   */
  headingLevel?: RecipeCardHeadingLevel;
  /** Preparation time label, e.g. `"15 min"`. */
  prepTime?: string | null;
  /** Cooking time label, e.g. `"30 min"`. */
  cookTime?: string | null;
  /** Prep time in whole minutes ("1 hr 15 min"). Takes precedence over `prepTime`; `0` hides it. */
  prepMinutes?: number | null;
  /** Cook time in whole minutes ("1 hr 15 min"). Takes precedence over `cookTime`; `0` hides it. */
  cookMinutes?: number | null;
  /**
   * Optional URL. When provided, wraps the entire card in an `<a>` tag so the
   * card is keyboard-navigable as a link.
   */
  href?: string;
  className?: string;
  /**
   * Optional card-level action rendered above the primary navigation surface.
   * Intended for controls.
   */
  action?: React.ReactNode;
  /**
   * Overrides the navigation element while preserving the canonical
   * RecipeCard link surface and focus treatment.
   */
  renderLink?: (props: RecipeCardLinkRenderProps) => React.ReactNode;
  /**
   * Passed through to RecipeImage for framework-specific rendering.
   */
  renderImage?: RecipeImageProps["renderImage"];
}

const LINK_CLASSNAME = "absolute inset-0 z-[2] rounded-[inherit] outline-none";

/**
 * RecipeCard
 *
 * The primary content unit of KitchenKin. Displays a recipe's food photograph,
 * title, category tags, description, and timing information in a consistent
 * layout that works identically across recipe discovery, my-recipes, and
 * favorites surfaces.
 *
 * **When to use:** Any grid or list that presents recipes as browseable items.
 * Pair with `RecipeCardSkeleton` while content is loading.
 *
 * **When not to use:** Recipe detail pages — those compose the individual
 * sub-components (`RecipeImage`, `RecipeMetadata`, `RecipeAuthor`, etc.)
 * directly in a two-column layout.
 *
 * **Navigation:** Pass `href` to make the entire card a link. The focus ring
 * appears on the wrapping anchor rather than the card itself (keyboard
 * `:focus-visible` only).
 *
 * **Accessibility:** The photo is decorative (`alt=""`) because the title is
 * the card's name. The stretched link is named by the title (`aria-labelledby`
 * when `id` is set) or by visually hidden "View recipe: {title}" text.
 *
 * **renderLink:** Must return the focusable link element itself as the first
 * child before the focus-indicator sibling — wrapping the link in an extra
 * node breaks the adjacent-sibling focus ring.
 *
 * **RSC compatible:** Yes — all composed components are RSC-compatible.
 */
export function RecipeCard({
  id,
  title,
  description,
  imageUrl,
  tags = [],
  allergens = [],
  headingLevel = 3,
  prepTime,
  cookTime,
  prepMinutes,
  cookMinutes,
  href,
  action,
  className,
  renderLink,
  renderImage,
}: RecipeCardProps) {
  const titleId = id ? `recipe-card-${id}-title` : undefined;
  const linkLabel = `View recipe: ${title}`;

  const Heading = `h${headingLevel}` as const;

  // One naming strategy: label by the visible title when we can reference it,
  // otherwise use visually hidden link text. Never both.
  const linkAccessibilityProps = titleId
    ? { "aria-labelledby": titleId }
    : {};

  const linkChildren = titleId ? null : (
    <span className="sr-only">{linkLabel}</span>
  );

  return (
    <Card
      className={cn(
        "relative h-full overflow-hidden transition-shadow",
        "hover:shadow-lg focus-within:shadow-lg",
        className,
      )}
    >
      {href &&
        (renderLink ? (
          renderLink({
            href,
            className: LINK_CLASSNAME,
            children: linkChildren,
            "data-slot": "recipe-card-link",
            ...linkAccessibilityProps,
          })
        ) : (
          <a
            data-slot="recipe-card-link"
            href={href}
            className={LINK_CLASSNAME}
            {...linkAccessibilityProps}
          >
            {linkChildren}
          </a>
        ))}

      {href && (
        <span
          data-slot="recipe-card-focus-indicator"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] rounded-[inherit]"
        />
      )}

      <div className="pointer-events-none relative z-[1] flex h-full min-w-0 flex-col gap-6">
        <RecipeImage src={imageUrl} alt="" renderImage={renderImage} />

        <CardHeader>
          <Heading id={titleId} className="text-lg font-semibold">
            {title}
          </Heading>

          {tags.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
              {tags.map((tag) => (
                <li key={tag}>
                  {isDietaryTag(tag) ? (
                    <DietaryBadge tag={tag} />
                  ) : (
                    <CategoryBadge label={tag} />
                  )}
                </li>
              ))}
            </ul>
          )}

          <AllergenList
            allergens={allergens}
            variant="inline"
            className="mt-2"
          />
        </CardHeader>

        {description && (
          <CardContent>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {description}
            </p>
          </CardContent>
        )}

        <CardFooter>
          <RecipeMetadata
            prepTime={prepTime}
            cookTime={cookTime}
            prepMinutes={prepMinutes}
            cookMinutes={cookMinutes}
          />
        </CardFooter>
      </div>

      {action && (
        <div className="pointer-events-auto absolute right-2 top-2 z-10">
          {action}
        </div>
      )}
    </Card>
  );
}
