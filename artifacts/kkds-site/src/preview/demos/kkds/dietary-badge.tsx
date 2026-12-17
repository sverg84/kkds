import { DietaryBadge } from '@sverg84/kkds-react';
import { DocBlock, Row, Stack } from '../../parts';

const DIETS = [
  'VEGAN',
  'VEGETARIAN',
  'GLUTEN_FREE',
  'DAIRY_FREE',
  'NUT_FREE',
  'KETO',
  'PALEO',
  'HALAL',
  'KOSHER',
];

export function DietaryBadgeDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Outline badge with a leaf icon for what a recipe is suitable for or free from — Vegan, Gluten free, Halal. Descriptive, not cautionary. RecipeCard renders known dietary values in tags with this badge automatically."
        whenToUse={[
          'Diet and free-from labels on recipe cards and detail pages',
          'Dietary filter summaries',
        ]}
        whenNotToUse={[
          'Allergens a recipe contains — use AllergenBadge / AllergenList',
          'Cuisines or meal types — use CategoryBadge',
        ]}
        composition="Pass the raw tag value; labels come from DIETARY_META (any casing, e.g. GlutenFree or GLUTEN_FREE). Use isDietaryTag(tag) to route a mixed tag list between DietaryBadge and CategoryBadge."
        accessibility="Text is full-contrast foreground; the leaf icon is decorative so the label alone carries meaning. Known tags show a description tooltip via title."
        example={`{recipe.tags.map((tag) =>
  isDietaryTag(tag) ? (
    <DietaryBadge key={tag} tag={tag} />
  ) : (
    <CategoryBadge key={tag} label={tag} />
  ),
)}`}
      />

      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Row label="Dietary badges">
          {DIETS.map((tag) => (
            <DietaryBadge key={tag} tag={tag} />
          ))}
        </Row>

        <Stack label="Any casing normalises">
          <Row>
            <DietaryBadge tag="GlutenFree" />
            <DietaryBadge tag="dairy-free" />
            <DietaryBadge tag="vegan" />
          </Row>
        </Stack>
      </div>
    </div>
  );
}
