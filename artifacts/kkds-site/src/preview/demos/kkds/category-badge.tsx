import { CategoryBadge } from "@sverg84/kkds-web";
import { DocBlock, Row, Stack } from "../../parts";

const MEAL_TYPES = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Snack",
  "Brunch",
];
const CUISINES = [
  "Italian",
  "Mexican",
  "Japanese",
  "Indian",
  "French",
  "Greek",
];
const NORMALISED = ["MIDDLE_EASTERN", "OnePot", "Weeknight", "sheet_pan"];

export function CategoryBadgeDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Warm secondary badge for recipe categories, meal types, and cuisines. Labels come from categoryLabel, which converts database values (SCREAMING_SNAKE_CASE, camelCase) to Title Case — pass raw API values directly without pre-processing."
        whenToUse={[
          "Recipe card tag row below the title",
          "Recipe detail page category section",
          "Filter chip lists for browsing by category or cuisine",
        ]}
        whenNotToUse={[
          "Allergens — use AllergenBadge / AllergenList",
          "Diet or free-from labels (Vegan, Gluten free) — use DietaryBadge",
          "Status indicators (active, draft, published)",
          "Navigation chips or tabs",
        ]}
        composition="Render a flex-wrap row of badges. Pass database enum values directly — normalisation is built in. Route dietary values to DietaryBadge with isDietaryTag(tag); keep allergens in their own AllergenList."
        accessibility="Badges are presentational. The containing section should have a visible or visually-hidden heading ('Categories') so screen reader users have context for the labels."
        example={`<div className="flex flex-wrap gap-1">
  {recipe.tags.map(tag => (
    <CategoryBadge key={tag} label={tag} />
  ))}
</div>`}
      />

      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Row label="Meal types">
          {MEAL_TYPES.map((tag) => (
            <CategoryBadge key={tag} label={tag} />
          ))}
        </Row>

        <Row label="Cuisines">
          {CUISINES.map((tag) => (
            <CategoryBadge key={tag} label={tag} />
          ))}
        </Row>

        <Stack label="Auto-normalised strings (snake_case / camelCase → Title Case)">
          <Row>
            {NORMALISED.map((tag) => (
              <CategoryBadge key={tag} label={tag} />
            ))}
          </Row>
        </Stack>
      </div>
    </div>
  );
}
