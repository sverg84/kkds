"use client";

import * as React from 'react';
import { RecipeSearchBar } from '@sverg84/kkds-react';
import { DocBlock, Stack } from '../../parts';

const DEMO_TITLES = [
  'Pasta Carbonara',
  'Mango Avocado Salad',
  'Chicken Tikka Masala',
  'Lemon Herb Chicken',
];

function ControlledDemo() {
  const [value, setValue] = React.useState('');
  const [submitted, setSubmitted] = React.useState('');
  const matches = DEMO_TITLES.filter((t) =>
    t.toLowerCase().includes(value.trim().toLowerCase()),
  ).length;
  const statusMessage = value
    ? `${matches} ${matches === 1 ? 'recipe' : 'recipes'} found`
    : '';
  return (
    <div className="space-y-2">
      <RecipeSearchBar
        value={value}
        onValueChange={setValue}
        onSubmit={setSubmitted}
        statusMessage={statusMessage}
        placeholder="Search recipes…"
      />
      {submitted && (
        <p className="text-xs text-muted-foreground">
          Submitted: <span className="font-medium text-foreground">{submitted}</span>
        </p>
      )}
      {value && (
        <p className="text-xs text-muted-foreground">
          Searching for: <span className="font-medium text-foreground">{value}</span>
        </p>
      )}
    </div>
  );
}

export function RecipeSearchBarDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Client-side controlled search input with a Search icon prefix and an inline clear button. Framework-agnostic — wire value and onValueChange to local React state or URL search params. The clear button renders automatically when value is non-empty. Distinct from Combobox (option picking) and Select (closed lists)."
        whenToUse={[
          'Recipe discovery page as the primary search entry point',
          'Any KitchenKin surface implementing recipe search or ingredient filtering',
        ]}
        whenNotToUse={[
          'Non-recipe search flows — use a plain InputGroup instead',
          'Searchable option picking — use Combobox',
          'Closed predefined lists — use Select',
          'Multi-field filter forms where search is one of many inputs and should not dominate',
        ]}
        composition="Control via React state or URL search params. Connect onClear to reset both the input value and any active query state (results, pagination). The clear button appears automatically when value is truthy."
        accessibility="Uses type='search' with aria-label (default 'Search recipes', overridable via ariaLabel). Escape clears; the clear button returns focus to the input. Pass onSubmit to get a role='search' landmark with Enter-to-submit, and statusMessage ('12 recipes found', 'No results for chicken pasta') to announce results through the built-in polite live region."
        example={`<RecipeSearchBar
  value={query}
  onValueChange={setQuery}
  onSubmit={(q) => router.push(\`/?q=\${q}\`)}
  statusMessage={\`\${count} recipes found\`}
  placeholder="Search recipes, ingredients, or cuisines…"
/>`}
      />

      <div className="rounded-xl border bg-card p-6 space-y-8">
        <Stack label="Interactive (controlled)">
          <div className="max-w-md">
            <ControlledDemo />
          </div>
        </Stack>

        <Stack label="Empty state — placeholder visible">
          <div className="max-w-md">
            <RecipeSearchBar value="" onValueChange={() => {}} />
          </div>
        </Stack>

        <Stack label="With value — clear button appears">
          <div className="max-w-md">
            <RecipeSearchBar
              value="chicken pasta"
              onValueChange={() => {}}
            />
          </div>
        </Stack>

        <Stack label="Custom placeholder">
          <div className="max-w-md">
            <RecipeSearchBar
              value=""
              onValueChange={() => {}}
              placeholder="Try 'pasta', 'vegan', or 'quick dinner'…"
            />
          </div>
        </Stack>
      </div>
    </div>
  );
}
