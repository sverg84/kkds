import { RecipeSteps } from "@sverg84/kkds-web";
import { DocBlock, Stack } from "../../parts";

export function RecipeStepsDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Numbered recipe instructions with optional tips."
        whenToUse={["Recipe detail pages"]}
        whenNotToUse={["Editing instructions — use StepEditor"]}
        composition="Pass RecipeStep objects or plain strings (KitchenKin's instructions: string[]); strings are numbered by position."
        accessibility="An ordered list, so position is announced; the number badges are aria-hidden to avoid double reading. Tips are paragraphs with a visible 'Tip:' prefix rather than aside landmarks."
        example={`<RecipeSteps title="Instructions" steps={recipe.instructions} />`}
      />
      <div className="rounded-xl border bg-card p-6">
        <Stack label="With tips">
          <div className="max-w-xl">
            <RecipeSteps
              title="Instructions"
              steps={[
                {
                  step: 1,
                  instruction:
                    "Bring a large pot of salted water to the boil and cook the spaghetti until al dente.",
                },
                {
                  step: 2,
                  instruction:
                    "Fry the guanciale over medium heat until crisp.",
                  tip: "Start in a cold pan so the fat renders slowly.",
                },
                "Whisk the yolks with the Pecorino and plenty of pepper.",
                "Toss the pasta with the guanciale off the heat, then stir in the egg mixture with a splash of pasta water.",
              ]}
            />
          </div>
        </Stack>
      </div>
    </div>
  );
}
