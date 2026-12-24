import { describe, expect, it } from "vitest";
import {
  describeIngredientCount,
  describeIngredientEntryPosition,
  findEmptyIngredientSections,
  fromIngredientEditorEntries,
  inferIngredientQuantityField,
  ingredientEntryLabel,
  isThemePreference,
  nativeTokens,
  toIngredientEditorEntries,
  type IngredientEditorEntry,
} from "../src";

const entries: IngredientEditorEntry[] = [
  { name: "salt", quantity: "1", unit: "tsp" },
  { kind: "section", title: "For the sauce" },
  { name: "butter", quantity: "2", unit: "tbsp" },
  { name: "flour", quantity: "1", unit: "tbsp" },
  { kind: "section", title: "Garnish" },
];

describe("ingredient editor rows", () => {
  it("round-trips sections through editor rows", () => {
    const stored = fromIngredientEditorEntries(entries.slice(0, 4));
    expect(stored.map((i) => i.section)).toEqual([
      null,
      "For the sauce",
      "For the sauce",
    ]);
    expect(toIngredientEditorEntries(stored)).toEqual(entries.slice(0, 4));
  });

  it("finds sections with no ingredients", () => {
    expect(findEmptyIngredientSections(entries)).toEqual([4]);
  });

  it("numbers ingredients and sections separately", () => {
    expect(ingredientEntryLabel(entries[3]!, 3, entries)).toBe("ingredient 3");
    expect(ingredientEntryLabel(entries[4]!, 4, entries)).toBe("section 2");
  });

  it("describes where a row sits", () => {
    expect(describeIngredientEntryPosition(entries[2]!, 2, entries)).toBe(
      "ingredient 2, in For the sauce",
    );
    expect(describeIngredientEntryPosition(entries[0]!, 0, entries)).toBe(
      "ingredient 1, before the first section",
    );
    expect(describeIngredientCount(entries)).toBe("3 ingredients");
  });

  it("infers the quantity field", () => {
    expect(inferIngredientQuantityField(entries)).toBe("quantity");
    expect(inferIngredientQuantityField([{ name: "egg", amount: "2" }])).toBe(
      "amount",
    );
  });
});

describe("theme and native tokens", () => {
  it("recognises theme preferences", () => {
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("sepia")).toBe(false);
  });

  it("converts sizes to dp and easing to bezier points", () => {
    expect(nativeTokens.radius.lg).toBe(10);
    expect(nativeTokens.fontSize.sm).toBe(14);
    expect(nativeTokens.motion.duration.normal).toBe(200);
    expect(nativeTokens.motion.easing.standard).toEqual([0.4, 0, 0.2, 1]);
  });
});
