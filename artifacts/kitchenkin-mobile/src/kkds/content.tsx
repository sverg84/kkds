import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import {
  groupIngredients,
  ingredientQuantity,
  normalizeRecipeSteps,
  scaleQuantity,
  type RecipeIngredient,
  type RecipeStepInput,
} from "@sverg84/kkds-common";
import { useKkdsTheme } from "../theme/theme";
import { Checkbox } from "../primitives/form";
import { Heading, Text, type HeadingLevel } from "../primitives/text";

// ─── SectionHeading ───────────────────────────────────────────────────────────

export interface SectionHeadingProps {
  children: string;
  /** Default: 2. */
  level?: HeadingLevel;
  /** Text or a control on the right, e.g. a ServingsStepper. */
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** SectionHeading: a section title with an optional trailing control. */
export function SectionHeading({
  children,
  level = 2,
  trailing,
  style,
}: SectionHeadingProps) {
  return (
    <View style={[styles.sectionHeading, style]}>
      <Heading level={level} size="xl" style={styles.flex}>
        {children}
      </Heading>
      {trailing}
    </View>
  );
}

// ─── IngredientList ───────────────────────────────────────────────────────────

export interface IngredientListProps {
  ingredients: readonly RecipeIngredient[];
  /** Multiplies every amount, e.g. `servings / recipe.servings`. Default: 1. */
  scale?: number;
  /** Lets cooks tick ingredients off while shopping or cooking. */
  checkable?: boolean;
  /** Heading above the list, e.g. "Ingredients". */
  title?: string;
  /** Level of `title`. Section headings use the next level. Default: 2. */
  headingLevel?: HeadingLevel;
  style?: StyleProp<ViewStyle>;
}

/** "1 1/2 cup flour, sifted (optional)" for one ingredient, scaled. */
export function ingredientText(
  ingredient: RecipeIngredient,
  scale = 1,
): {
  amount: string;
  rest: string;
} {
  const quantity = ingredientQuantity(ingredient);
  const amount = [
    quantity ? scaleQuantity(quantity, scale) : null,
    ingredient.unit,
  ]
    .filter(Boolean)
    .join(" ");
  const rest = [
    ingredient.name,
    ingredient.note ? `, ${ingredient.note}` : "",
    ingredient.optional ? " (optional)" : "",
  ].join("");
  return { amount, rest };
}

/**
 * IngredientList
 *
 * Ingredients grouped by section, scaled by `scale`. Each row is read as one
 * phrase ("1 1/2 cup flour"); with `checkable`, rows are checkboxes.
 */
export function IngredientList({
  ingredients,
  scale = 1,
  checkable = false,
  title,
  headingLevel = 2,
  style,
}: IngredientListProps) {
  const theme = useKkdsTheme();
  const [checked, setChecked] = React.useState<ReadonlySet<number>>(new Set());
  const groups = groupIngredients(ingredients);
  const sectionLevel = Math.min(headingLevel + 1, 6) as HeadingLevel;
  const frame = {
    borderColor: theme.colors.border,
    borderRadius: theme.tokens.radius.lg,
  };

  let offset = 0;
  return (
    <View style={[styles.stack, style]}>
      {title ? <Heading level={headingLevel}>{title}</Heading> : null}
      {groups.map((group, groupIndex) => {
        const start = offset;
        // oxlint-disable-next-line react/immutability -- a running count, used only while this maps
        offset += group.ingredients.length;
        return (
          <View key={`group-${groupIndex}`} style={styles.group}>
            {group.section ? (
              <Heading level={sectionLevel} size="sm">
                {group.section}
              </Heading>
            ) : null}
            <View role="list" style={[styles.list, frame]}>
              {group.ingredients.map((ingredient, i) => {
                const index = start + i;
                const { amount, rest } = ingredientText(ingredient, scale);
                const phrase = amount ? `${amount} ${rest}` : rest;
                const row = [
                  styles.row,
                  i > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.colors.border,
                  },
                ];
                const key = ingredient.id ?? `${ingredient.name}-${index}`;
                if (checkable) {
                  const isChecked = checked.has(index);
                  return (
                    <View key={key} role="listitem" style={row}>
                      <Checkbox
                        checked={isChecked}
                        label={phrase}
                        strikeThroughWhenChecked
                        onCheckedChange={(next) =>
                          setChecked((previous) => {
                            const copy = new Set(previous);
                            if (next) copy.add(index);
                            else copy.delete(index);
                            return copy;
                          })
                        }
                      />
                    </View>
                  );
                }
                return (
                  <View
                    key={key}
                    role="listitem"
                    accessible
                    aria-label={phrase}
                    style={row}
                  >
                    <Text size="sm">
                      {amount ? (
                        <Text size="sm" weight="semibold">{`${amount} `}</Text>
                      ) : null}
                      {ingredient.name}
                      {ingredient.note ? (
                        <Text
                          size="sm"
                          tone="muted"
                        >{`, ${ingredient.note}`}</Text>
                      ) : null}
                      {ingredient.optional ? (
                        <Text size="sm" tone="muted">
                          {" (optional)"}
                        </Text>
                      ) : null}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── RecipeSteps ──────────────────────────────────────────────────────────────

export interface RecipeStepsProps {
  /** Strings or `{ instruction }` objects. */
  steps: readonly RecipeStepInput[];
  /** Heading above the steps, e.g. "Instructions". */
  title?: string;
  headingLevel?: HeadingLevel;
  style?: StyleProp<ViewStyle>;
}

/** RecipeSteps: numbered instructions; each step reads "Step 2: …". */
export function RecipeSteps({
  steps,
  title,
  headingLevel = 2,
  style,
}: RecipeStepsProps) {
  const theme = useKkdsTheme();
  const items = normalizeRecipeSteps(steps);
  return (
    <View style={[styles.stack, style]}>
      {title ? <Heading level={headingLevel}>{title}</Heading> : null}
      <View role="list" style={styles.steps}>
        {items.map((step) => (
          <View
            key={step.step}
            role="listitem"
            accessible
            aria-label={`Step ${step.step}: ${step.instruction}${step.tip ? `. Tip: ${step.tip}` : ""}`}
            style={styles.step}
          >
            <View
              style={[
                styles.stepNumber,
                {
                  backgroundColor: theme.colors.secondary,
                  borderRadius: theme.tokens.radius.full,
                },
              ]}
            >
              <Text size="xs" weight="semibold" color="secondaryForeground">
                {step.step}
              </Text>
            </View>
            <View style={styles.flex}>
              <Text size="base">{step.instruction}</Text>
              {step.tip ? (
                <Text size="sm" tone="muted">
                  {`Tip: ${step.tip}`}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sectionHeading: { flexDirection: "row", alignItems: "center", gap: 12 },
  stack: { gap: 12 },
  group: { gap: 8 },
  list: { borderWidth: 1, overflow: "hidden" },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: "center",
  },
  steps: { gap: 16 },
  step: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  stepNumber: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
});
