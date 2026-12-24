import { useId, type ReactNode } from "react";
import {
  normalizeRecipeSteps,
  type RecipeStepInput,
} from "@sverg84/kkds-common";
import { cn } from "../../lib/utils";
import { TitledSection, type HeadingLevel } from "./section-heading";

export interface RecipeStepsProps {
  /** Steps as `RecipeStep` objects or plain strings (numbered by position). */
  steps: readonly RecipeStepInput[];
  /** Section heading, e.g. "Instructions". Omit when the page already provides one. */
  title?: ReactNode;
  /** Heading level for `title`. Default: 2. */
  headingLevel?: HeadingLevel;
  className?: string;
}

/**
 * RecipeSteps
 *
 * Numbered recipe instructions with optional per-step tips.
 *
 * **When to use:** Recipe detail pages.
 *
 * **When not to use:** Editing steps — use `StepEditor`.
 *
 * **Accessibility:** An `<ol>`, so screen readers announce "step 2 of 6"
 * style positions; the decorative number badges are `aria-hidden` to avoid
 * reading numbers twice. Non-sequential `step` values are passed to the list
 * item's `value`. Tips are plain paragraphs prefixed with a visible "Tip:"
 * rather than `<aside>` landmarks, which would flood landmark navigation.
 *
 * **RSC compatible:** Yes.
 */
export function RecipeSteps({
  steps,
  title,
  headingLevel = 2,
  className,
}: RecipeStepsProps) {
  const titleId = useId();
  const normalized = normalizeRecipeSteps(steps);

  return (
    <TitledSection
      title={title}
      titleId={titleId}
      headingLevel={headingLevel}
      slot="recipe-steps"
      className={className}
    >
      <ol className="space-y-4">
        {normalized.map((step, index) => (
          <li
            key={`${step.step}-${index}`}
            value={step.step}
            className="flex gap-3 text-sm"
          >
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground"
            >
              {step.step}
            </span>
            <div className={cn("min-w-0 space-y-1.5 pt-1 leading-relaxed")}>
              <p>{step.instruction}</p>
              {step.tip && (
                <p className="rounded-md bg-muted px-3 py-2 text-muted-foreground">
                  <span className="font-medium text-foreground">Tip: </span>
                  {step.tip}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </TitledSection>
  );
}
