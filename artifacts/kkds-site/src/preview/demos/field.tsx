import {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
  Input,
  Switch,
} from "@sverg84/kkds-react";
import { DocBlock } from "../parts";

export function FieldDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Form-field composition: labels, descriptions, errors, and orientation variants around inputs and controls."
        whenToUse={[
          "Any labeled control that needs description or error text",
          "Grouped account/settings forms with FieldSet + FieldLegend",
          "Horizontal control + copy layouts (e.g. Switch + title)",
        ]}
        whenNotToUse={[
          "Standalone unlabeled inputs in dense toolbars",
          "Empty-state messaging — use Empty",
        ]}
        composition="Wrap the control in FieldControl (render={<Input />}, render={<Textarea />}) or spread useFieldControlProps() into it. Field then wires FieldLabel htmlFor, aria-describedby (description + error) and aria-invalid automatically; explicit id/htmlFor still win. Use FieldTitle for non-label headings beside switches/checkboxes. FieldError accepts children or an errors array of { message?: string }."
        accessibility="Pass invalid to Field to set aria-invalid on the control. Keep FieldError mounted and toggle its content: inside a Field it is an empty polite live region until a message arrives, so errors are announced without interrupting and server-rendered errors do not fire like role=alert. Prefer FieldTitle + aria-labelledby for composite controls without a native label target."
        example={`<Field invalid={!!error}>
  <FieldLabel>Email</FieldLabel>
  <FieldControl render={<Input type="email" />} />
  <FieldDescription>Used for notifications.</FieldDescription>
  <FieldError>{error}</FieldError>
</Field>`}
      />

      <div className="max-w-lg rounded-xl border bg-card p-6">
        <FieldSet>
          <FieldLegend>Account details</FieldLegend>
          <FieldGroup>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <FieldControl
                render={<Input type="email" defaultValue="alex@example.com" />}
              />
              <FieldDescription>
                Used for account notifications.
              </FieldDescription>
            </Field>
            <Field invalid>
              <FieldLabel>Handle</FieldLabel>
              <FieldControl render={<Input defaultValue="a" />} />
              <FieldError>Use at least three characters.</FieldError>
            </Field>
            <FieldSeparator>Preferences</FieldSeparator>
            <Field orientation="horizontal">
              <Switch
                id="field-marketing"
                aria-labelledby="field-marketing-title"
                defaultChecked
              />
              <FieldContent>
                <FieldTitle id="field-marketing-title">
                  Product updates
                </FieldTitle>
                <FieldDescription>
                  Monthly product and release notes.
                </FieldDescription>
              </FieldContent>
            </Field>
          </FieldGroup>
        </FieldSet>
      </div>
    </div>
  );
}
