import { Checkbox, Field, FieldLabel } from "@sverg84/kkds-web";
import { DocBlock, Row } from "../parts";

export function CheckboxDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Binary choice for forms and checklists. Used by IngredientList's checkable cooking mode."
        whenToUse={[
          "Opt-ins and multi-choice lists in forms",
          "Ticking items off a checklist",
        ]}
        whenNotToUse={[
          "Settings that apply immediately — use Switch",
          "Pressed toolbar buttons — use Toggle",
        ]}
        composition="Wrap in a <label> for the simplest labelling (the whole row becomes the target), or pair with FieldLabel + id inside a Field."
        accessibility="Border meets 3:1 non-text contrast; checked adds a check mark, not just colour; an invisible hit area extends the 16px box for touch. Space toggles."
        example={`<label className="flex items-center gap-2">
  <Checkbox defaultChecked /> Email me new recipes
</label>`}
      />
      <div className="rounded-xl border bg-card p-6 space-y-6">
        <Row label="Wrapping label">
          <label className="flex items-center gap-2 text-sm">
            <Checkbox defaultChecked /> Email me new recipes
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox /> Weekly digest
          </label>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox disabled /> Disabled
          </label>
        </Row>
        <Field orientation="horizontal">
          <Checkbox id="demo-terms" />
          <FieldLabel htmlFor="demo-terms">
            Accept the community guidelines
          </FieldLabel>
        </Field>
      </div>
    </div>
  );
}
