import { RecipeCard } from "@sverg84/kkds-web";
import { DocBlock, Stack } from "../../parts";
import { FavoriteButton } from "@sverg84/kkds-web";

const SAMPLE_RECIPES = [
  {
    title: "Pasta Carbonara",
    description:
      "A classic Roman pasta dish made with eggs, Pecorino Romano, guanciale, and black pepper. Rich, silky, and deeply satisfying.",
    imageUrl:
      "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=640&h=360&fit=crop",
    tags: ["Italian", "Dinner", "QUICK"],
    allergens: ["Dairy", "Eggs", "Wheat"],
    prepTime: "10 min",
    cookTime: "20 min",
    action: <FavoriteButton recipeTitle="Pasta Carbonara" />,
  },
  {
    id: "recipe-mango-avocado-salad",
    title: "Mango Avocado Salad",
    description:
      "Bright, fresh, and full of tropical flavour. A weeknight salad that comes together in minutes.",
    imageUrl:
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=640&h=360&fit=crop",
    tags: ["VEGAN", "GLUTEN_FREE", "Salad"],
    prepTime: "15 min",
    cookTime: null,
    action: <FavoriteButton recipeTitle="Mango Avocado Salad" />,
  },
  {
    title: "Chocolate Lava Cake",
    description:
      "Warm individual chocolate cakes with a molten centre. The ultimate dinner party dessert.",
    imageUrl: null,
    tags: ["Dessert", "French"],
    prepTime: "15 min",
    cookTime: "12 min",
    action: <FavoriteButton recipeTitle="Chocolate Lava Cake" />,
  },
];

export function RecipeCardDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Primary recipe content unit composed from RecipeImage, CategoryBadge, RecipeMetadata, and the Card primitive. Used identically across discovery, my-recipes, and favourites surfaces — any change to the card's visual design propagates everywhere automatically."
        whenToUse={[
          "Recipe discovery feed and search results",
          "My Recipes and Favourites collection grids",
          "Any surface that presents multiple recipes in a grid layout",
        ]}
        whenNotToUse={[
          "Compact list rows — keep those as app-owned markup until a shared Item primitive exists",
          "Search result snippets or autocomplete suggestions",
          "Related-recipe references that only need a title and thumbnail",
        ]}
        composition="Always render in a responsive grid: grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3. Provide href (or renderLink) to make the card navigable. Pass favorites through action so they stay a separate interactive element from the link surface. Pair with RecipeCardSkeleton count={n} using the identical grid class."
        accessibility="When href/renderLink is provided the card exposes a single navigation surface labelled by the title (aria-labelledby when id is set, otherwise visually hidden 'View recipe: …' text). The photo is decorative (alt='') because the title already names the card. Set headingLevel to match the page outline: 2 directly under the page h1, 3 (default) under a section h2. Allergens render in a list named 'Contains'. Keep action controls outside the link surface — nested interactive elements fail WCAG 2.1."
        example={`<RecipeCard
  title={recipe.title}
  description={recipe.description}
  imageUrl={recipe.imageUrl}
  tags={recipe.tags}
  prepTime={recipe.prepTime}
  cookTime={recipe.cookTime}
  href={'/recipe/' + recipe.id}
  action={<FavoriteToggle />}
  renderLink={(props) => <a {...props} />}
  renderImage={(props) => <img {...props} />}
/>`}
      />

      <div className="rounded-xl border bg-card p-6 space-y-10">
        <Stack label="Single card — full props">
          <div className="max-w-sm">
            <RecipeCard {...SAMPLE_RECIPES[0]} />
          </div>
        </Stack>

        <Stack label="Without image — placeholder">
          <div className="max-w-sm">
            <RecipeCard {...SAMPLE_RECIPES[2]} />
          </div>
        </Stack>

        <Stack label="With href + action (separate interactive elements)">
          <p className="text-xs text-muted-foreground max-w-prose">
            The favorite control uses the{" "}
            <code className="rounded bg-muted px-1">action</code> slot above the
            navigation surface. Do not nest buttons inside the card body when{" "}
            <code className="rounded bg-muted px-1">href</code> is set.
          </p>
          <div className="max-w-sm">
            <RecipeCard {...SAMPLE_RECIPES[1]} href="#recipe-2" />
          </div>
        </Stack>

        <Stack label="renderLink escape hatch (framework Link stand-in)">
          <p className="text-xs text-muted-foreground max-w-prose">
            Swap the default anchor for Next.js{" "}
            <code className="rounded bg-muted px-1">Link</code> (or similar)
            while KKDS keeps the inset focus ring and hit target. This demo adds
            a data attribute to prove the hatch is used.
          </p>
          <div className="max-w-sm">
            <RecipeCard
              {...SAMPLE_RECIPES[0]}
              href="#recipe-render-link"
              renderLink={({ href, className, children, ...rest }) => (
                <a
                  href={href}
                  className={className}
                  data-kkds-render-link="true"
                  {...rest}
                >
                  {children}
                </a>
              )}
            />
          </div>
        </Stack>

        <Stack label="renderImage passthrough (framework Image stand-in)">
          <div className="max-w-sm">
            <RecipeCard
              {...SAMPLE_RECIPES[1]}
              renderImage={({ src, alt, priority, className }) => (
                <img
                  src={src}
                  alt={alt}
                  className={className}
                  loading={priority ? "eager" : "lazy"}
                  data-kkds-render-image="true"
                />
              )}
            />
          </div>
        </Stack>

        <Stack label="Responsive card grid (1→2→3 columns)">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SAMPLE_RECIPES.map((r) => (
              <RecipeCard key={r.title} {...r} />
            ))}
          </div>
        </Stack>
      </div>
    </div>
  );
}
