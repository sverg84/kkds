import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  IngredientEditor,
  RepeatableFieldList,
  StepEditor,
  type IngredientEditorItem,
  type RepeatableFieldRowErrors,
  type StepEditorItem,
} from "../src";
import { expectNoAxeViolations } from "./axe";

describe("IngredientEditor without row ids", () => {
  function Harness({
    onChange,
    getRowErrors,
  }: {
    onChange?: (items: IngredientEditorItem[]) => void;
    getRowErrors?: (item: IngredientEditorItem, index: number) => RepeatableFieldRowErrors | undefined;
  }) {
    // Shaped like a strict form schema: no `id` field.
    const [items, setItems] = React.useState<IngredientEditorItem[]>([
      { amount: "400", unit: "g", name: "spaghetti" },
      { amount: "4", unit: "", name: "egg yolks" },
    ]);
    return (
      <IngredientEditor
        ingredients={items}
        onIngredientsChange={(next) => {
          setItems(next);
          onChange?.(next);
        }}
        getRowErrors={getRowErrors}
      />
    );
  }

  it("keeps row identity and focus through add and remove", async () => {
    const changes: IngredientEditorItem[][] = [];
    render(<Harness onChange={(next) => changes.push(next)} />);

    const secondName = screen.getByRole("textbox", { name: "Name, ingredient 2" });
    await userEvent.click(screen.getByRole("button", { name: "Remove ingredient 1: spaghetti" }));
    // The same DOM node moved up: React kept the row's key.
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Name, ingredient 1" })).toBe(secondName),
    );
    expect(screen.getByRole("textbox", { name: "Amount, ingredient 1" })).toHaveFocus();

    await userEvent.click(screen.getByRole("button", { name: "Add ingredient" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Amount, ingredient 2" })).toHaveFocus(),
    );

    // Rows reach the form without an id.
    for (const row of changes.flat()) expect(row).not.toHaveProperty("id");
  });

  it("shows row errors, links them to their fields, and announces them", async () => {
    const errors: Record<number, RepeatableFieldRowErrors> = {};
    const { container, rerender } = render(<Harness getRowErrors={(_, i) => errors[i]} />);

    // The error region is mounted (and empty) before any error appears.
    const regions = container.querySelectorAll('[data-slot="repeatable-field-row-errors"]');
    expect(regions).toHaveLength(2);
    regions.forEach((region) => {
      expect(region).toHaveAttribute("aria-live", "polite");
      expect(region).toBeEmptyDOMElement();
    });

    errors[1] = { amount: "Amount must be a number.", name: "Enter an ingredient." };
    rerender(<Harness getRowErrors={(_, i) => ({ ...errors[i] })} />);

    const amount = screen.getByRole("textbox", { name: "Amount, ingredient 2" });
    const name = screen.getByRole("textbox", { name: "Name, ingredient 2" });
    const unit = screen.getByRole("textbox", { name: "Unit, ingredient 2" });
    expect(amount).toHaveAttribute("aria-invalid", "true");
    expect(amount).toHaveAccessibleDescription("Amount must be a number.");
    expect(name).toHaveAccessibleDescription("Enter an ingredient.");
    expect(unit).not.toHaveAttribute("aria-invalid");
    expect(unit).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("textbox", { name: "Name, ingredient 1" })).not.toHaveAttribute(
      "aria-invalid",
    );
    expect(regions[1]).toHaveTextContent("Amount must be a number.Enter an ingredient.");
    await expectNoAxeViolations(container);
  });
});

describe("StepEditor row errors", () => {
  it("links an instruction error to its textarea", async () => {
    function Harness() {
      const [steps, setSteps] = React.useState<StepEditorItem[]>([
        { instruction: "Boil water" },
        { instruction: "" },
      ]);
      return (
        <StepEditor
          steps={steps}
          onStepsChange={setSteps}
          getRowErrors={(step) => ({ instruction: step.instruction ? undefined : "Describe this step." })}
        />
      );
    }
    const { container } = render(<Harness />);
    const step2 = screen.getByRole("textbox", { name: "Step 2" });
    expect(step2).toHaveAttribute("aria-invalid", "true");
    expect(step2).toHaveAccessibleDescription("Describe this step.");
    expect(screen.getByRole("textbox", { name: "Step 1" })).not.toHaveAttribute("aria-invalid");

    await userEvent.type(step2, "Add pasta");
    expect(step2).not.toHaveAttribute("aria-invalid");
    await expectNoAxeViolations(container);
  });
});

describe("RepeatableFieldList with a field array", () => {
  type Row = { name: string };
  type FieldRow = Row & { id: string };

  /**
   * Mimics react-hook-form's useFieldArray: values carry no id; `fields` get a
   * generated `id`; inputs are uncontrolled (like `register`), so a wrong key
   * would show the wrong value.
   */
  function FieldArrayHarness() {
    const nextId = React.useRef(3);
    const [fields, setFields] = React.useState<FieldRow[]>([
      { id: "f1", name: "flour" },
      { id: "f2", name: "salt" },
    ]);
    const append = (value: Row) =>
      setFields((current) => [...current, { ...value, id: `f${nextId.current++}` }]);
    const remove = (index: number) =>
      setFields((current) => current.filter((_, i) => i !== index));

    return (
      <RepeatableFieldList<FieldRow>
        legend="Ingredients"
        itemNoun="ingredient"
        items={fields}
        getKey={(field) => field.id}
        onAdd={(row) => append(row)}
        onRemove={remove}
        createItem={() => ({ id: "", name: "" })}
        describeItem={(field) => field.name}
        renderItem={(field, row) => (
          <input
            aria-label={`Name, ingredient ${row.position}`}
            defaultValue={field.name}
            {...row.errorProps("name")}
          />
        )}
      />
    );
  }

  it("uses the field id as key and manages focus through onAdd/onRemove", async () => {
    const { container } = render(<FieldArrayHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Remove ingredient 1: flour" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Name, ingredient 1" })).toHaveFocus(),
    );
    expect(screen.getByRole("textbox", { name: "Name, ingredient 1" })).toHaveValue("salt");

    await userEvent.click(screen.getByRole("button", { name: "Add ingredient" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Name, ingredient 2" })).toHaveFocus(),
    );
    expect(screen.getByRole("textbox", { name: "Name, ingredient 1" })).toHaveValue("salt");
    await expectNoAxeViolations(container);
  });
});

describe("IngredientEditor quantity field", () => {
  function Harness({
    initial,
    quantityField,
    onChange,
  }: {
    initial: IngredientEditorItem[];
    quantityField?: "quantity" | "amount";
    onChange: (items: IngredientEditorItem[]) => void;
  }) {
    const [items, setItems] = React.useState(initial);
    return (
      <IngredientEditor
        ingredients={items}
        quantityField={quantityField}
        minItems={0}
        onIngredientsChange={(next) => {
          setItems(next);
          onChange(next);
        }}
      />
    );
  }

  const last = (changes: IngredientEditorItem[][]) => changes[changes.length - 1]!;

  it("adds rows with `amount` when the existing rows use it", async () => {
    const changes: IngredientEditorItem[][] = [];
    render(
      <Harness
        initial={[{ amount: "400", unit: "g", name: "spaghetti" }]}
        onChange={(next) => changes.push(next)}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Add ingredient" }));
    const added = last(changes)[1]!;
    expect(added).toHaveProperty("amount", "");
    expect(added).not.toHaveProperty("quantity");

    await userEvent.type(screen.getByRole("textbox", { name: "Amount, ingredient 2" }), "2");
    expect(last(changes)[1]).toMatchObject({ amount: "2" });
    expect(last(changes)[1]).not.toHaveProperty("quantity");
  });

  it("keeps `quantity` as the default", async () => {
    const changes: IngredientEditorItem[][] = [];
    render(
      <Harness
        initial={[{ quantity: "1", unit: "cup", name: "rice" }]}
        onChange={(next) => changes.push(next)}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Add ingredient" }));
    expect(last(changes)[1]).toHaveProperty("quantity", "");
    expect(last(changes)[1]).not.toHaveProperty("amount");
  });

  it("uses quantityField for an empty list and normalises mixed rows on edit", async () => {
    const changes: IngredientEditorItem[][] = [];
    render(
      <Harness
        initial={[{ quantity: "3", name: "eggs" }]}
        quantityField="amount"
        onChange={(next) => changes.push(next)}
      />,
    );
    // A row that arrived with the other name still shows its value…
    const amount = screen.getByRole("textbox", { name: "Amount, ingredient 1" });
    expect(amount).toHaveValue("3");
    // …and editing it moves the value to the list's field.
    await userEvent.type(amount, "0");
    expect(last(changes)[0]).toEqual({ amount: "30", name: "eggs" });

    await userEvent.click(screen.getByRole("button", { name: /^Remove ingredient 1/ }));
    expect(last(changes)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: "Add ingredient" }));
    expect(last(changes)[0]).toHaveProperty("amount", "");
    expect(last(changes)[0]).not.toHaveProperty("quantity");
  });
});
