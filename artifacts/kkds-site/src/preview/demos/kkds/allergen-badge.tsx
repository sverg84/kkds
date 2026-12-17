import {
  AllergenBadge,
  AllergenList,
  CategoryBadge,
  DietaryBadge,
} from '@sverg84/kkds-react';
import { DocBlock, Row, Stack } from '../../parts';

const ALLERGENS = [
  'GLUTEN',
  'WHEAT',
  'DAIRY',
  'EGGS',
  'TREE_NUTS',
  'PEANUTS',
  'SESAME',
  'SOY',
  'FISH',
  'SHELLFISH',
];

export function AllergenBadgeDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Outline badge with a warning icon for allergens a recipe contains. Pair with AllergenList, which groups badges under a 'Contains' heading. Accepts canonical keys (TREE_NUTS) or KitchenKin's API values (TreeNuts) — both render 'Tree nuts'."
        whenToUse={[
          'Allergen section of recipe detail pages (via AllergenList)',
          'Compact allergen rows on recipe cards (RecipeCard allergens prop)',
        ]}
        whenNotToUse={[
          "Free-from or diet labels (Vegan, Gluten free) — use DietaryBadge",
          'Categories or cuisines — use CategoryBadge',
          'Status badges, navigation chips, or filter controls',
        ]}
        composition="Render through AllergenList rather than a hand-made row: it dedupes tags in any casing, renders list semantics, and names the group. variant='section' adds a visible heading for detail pages; variant='inline' is a named list for cards. Pass emptyText (e.g. 'No major allergens') when an empty result is meaningful."
        accessibility="Text is full-contrast foreground and the warning icon is decorative, so meaning never depends on colour. The group name ('Contains') is load-bearing for screen readers — AllergenList provides it as a heading (section) or list label (inline). Known allergens show a description tooltip via title."
        example={`<AllergenList
  allergens={recipe.allergens} // e.g. ["Dairy", "Eggs", "TreeNuts"]
  headingLevel={2}
  emptyText="No major allergens"
/>`}
      />

      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Row label="Allergen badges">
          {ALLERGENS.map((a) => (
            <AllergenBadge key={a} tag={a} />
          ))}
        </Row>

        <Stack label="AllergenList — section (detail pages)">
          <AllergenList allergens={['Dairy', 'Eggs', 'TreeNuts', 'DAIRY']} />
        </Stack>

        <Stack label="AllergenList — inline (cards)">
          <AllergenList
            variant="inline"
            allergens={['Wheat', 'Sesame']}
          />
        </Stack>

        <Stack label="AllergenList — empty with emptyText">
          <AllergenList allergens={[]} emptyText="No major allergens" />
        </Stack>

        <Stack label="Three badge kinds, three treatments">
          <p className="text-xs text-muted-foreground">
            CategoryBadge (filled) describes, DietaryBadge (leaf) says who the
            recipe suits, AllergenBadge (warning) says what it contains.
          </p>
          <Row>
            <CategoryBadge label="Italian" />
            <DietaryBadge tag="VEGETARIAN" />
            <AllergenBadge tag="GLUTEN" />
          </Row>
        </Stack>
      </div>
    </div>
  );
}
