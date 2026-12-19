import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, userEvent, waitFor } from "storybook/test";

import {
  Checkbox,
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
  Textarea,
} from "../../src";

type FieldStoryArgs = React.ComponentProps<typeof Field> & {
  label: string;
  description: string;
  error: string;
};

const meta = {
  title: "Custom/Field",
  component: Field,
  subcomponents: {
    FieldLabel,
    FieldControl,
    FieldDescription,
    FieldError,
    FieldContent,
    FieldTitle,
    FieldSet,
    FieldLegend,
    FieldGroup,
    FieldSeparator,
  } as Record<string, React.ComponentType<unknown>>,
  args: {
    orientation: "vertical",
    invalid: false,
    label: "Handle",
    description: "Shown on your profile and in recipe credits.",
    error: "",
  },
  argTypes: {
    orientation: {
      control: "radio",
      options: ["vertical", "horizontal", "responsive"],
    },
    invalid: { control: "boolean" },
    label: { control: "text" },
    description: { control: "text" },
    error: { control: "text" },
  },
  render: ({ label, description, error, ...args }) => (
    <div className="max-w-sm">
      <Field {...args}>
        <FieldLabel>{label}</FieldLabel>
        <FieldControl render={<Input />} />
        {description && <FieldDescription>{description}</FieldDescription>}
        <FieldError>{error}</FieldError>
      </Field>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          "Form-field composition. Wrap the control in `FieldControl` (or spread `useFieldControlProps()`) and Field wires it: `FieldLabel` gets `htmlFor`, the control gets `aria-describedby` (description plus a non-empty error) and `aria-invalid` when the Field is `invalid`. Keep `FieldError` mounted: it is an empty polite live region until a message arrives. Explicit `id` / `htmlFor` / `aria-*` still win.",
      },
    },
  },
} satisfies Meta<FieldStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LabelAndControl: Story = {
  args: { label: "Email", description: "" },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    // No description or error: nothing to describe, and not invalid.
    await expect(input).not.toHaveAttribute("aria-describedby");
    await expect(input).not.toHaveAttribute("aria-invalid");
    // The empty error region stays mounted, ready to announce politely.
    const region = canvasElement.querySelector("[data-slot=field-error]");
    await expect(region).toHaveAttribute("aria-live", "polite");
    await expect(region).toBeEmptyDOMElement();
    // Clicking the label focuses the control.
    await userEvent.click(canvas.getByText("Email"));
    await expect(input).toHaveFocus();
  },
};

export const WithDescription: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Handle" }),
    ).toHaveAccessibleDescription(
      "Shown on your profile and in recipe credits.",
    );
  },
};

export const InvalidWithError: Story = {
  args: { invalid: true, error: "Use at least three characters." },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("textbox", { name: "Handle" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "Shown on your profile and in recipe credits. Use at least three characters.",
    );
    await expect(
      canvasElement.querySelector("[data-slot=field]"),
    ).toHaveAttribute("data-invalid", "true");
    // A polite region, not role=alert (which fires on server-rendered errors).
    await expect(canvas.queryByRole("alert")).toBeNull();
    await expect(
      canvas.getByText("Use at least three characters."),
    ).toHaveAttribute("aria-live", "polite");
  },
};

export const ErrorList: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field invalid>
        <FieldLabel>Password</FieldLabel>
        <FieldControl
          render={
            <Input
              type="password"
              defaultValue="abc"
              autoComplete="new-password"
            />
          }
        />
        <FieldError
          errors={[
            { message: "Use at least 12 characters." },
            { message: "Include a number or symbol." },
            { message: "Use at least 12 characters." },
          ]}
        />
      </Field>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Duplicate messages collapse; several render as a list.
    const items = canvas.getAllByRole("listitem");
    await expect(items.map((li) => li.textContent)).toEqual([
      "Use at least 12 characters.",
      "Include a number or symbol.",
    ]);
    const input = canvasElement.querySelector("input")!;
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "Use at least 12 characters. Include a number or symbol.",
    );
  },
};

export const LiveValidation: Story = {
  render: function Render() {
    const [value, setValue] = React.useState("");
    const [touched, setTouched] = React.useState(false);
    const error =
      touched && value.trim().length < 3
        ? "Use at least three characters."
        : "";
    return (
      <div className="max-w-sm">
        <Field invalid={Boolean(error)}>
          <FieldLabel>Recipe title</FieldLabel>
          <FieldControl
            render={<Input />}
            value={value}
            onChange={(event) => setValue(event.currentTarget.value)}
            onBlur={() => setTouched(true)}
          />
          <FieldDescription>
            Validated when you leave the field.
          </FieldDescription>
          <FieldError>{error}</FieldError>
        </Field>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Recipe title" });
    await userEvent.click(input);
    await userEvent.keyboard("Pi");
    await userEvent.tab();

    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    await expect(input).toHaveAccessibleDescription(
      "Validated when you leave the field. Use at least three characters.",
    );

    // Fixing the value clears the error and its description reference.
    await userEvent.click(input);
    await userEvent.keyboard("zza");
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"));
    await expect(input).toHaveAccessibleDescription(
      "Validated when you leave the field.",
    );
  },
};

export const WithTextarea: Story = {
  render: () => (
    <div className="max-w-md">
      <Field>
        <FieldLabel>Description</FieldLabel>
        <FieldControl
          render={<Textarea placeholder="What makes this recipe special?" />}
        />
        <FieldDescription>
          Two or three sentences. Shown on the recipe card.
        </FieldDescription>
        <FieldError />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "Description" });
    await expect(textarea.tagName).toBe("TEXTAREA");
    await expect(textarea).toHaveAccessibleDescription(
      "Two or three sentences. Shown on the recipe card.",
    );
  },
};

export const Required: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field>
        <FieldLabel>
          Recipe title
          <span aria-hidden="true" className="text-destructive-text">
            *
          </span>
        </FieldLabel>
        <FieldControl render={<Input />} required />
        <FieldDescription>Required to publish.</FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Recipe title" }),
    ).toBeRequired();
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field data-disabled="true">
        <FieldLabel>Handle</FieldLabel>
        <FieldControl render={<Input />} defaultValue="maria-rossi" disabled />
        <FieldDescription>
          Handles can be changed once every 30 days.
        </FieldDescription>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Handle" }),
    ).toBeDisabled();
  },
};

export const HorizontalCheckbox: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field orientation="horizontal">
        <FieldControl render={<Checkbox />} />
        <FieldContent>
          <FieldLabel>Share with the community</FieldLabel>
          <FieldDescription>
            Anyone can find and save this recipe.
          </FieldDescription>
        </FieldContent>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const checkbox = canvas.getByRole("checkbox", {
      name: "Share with the community",
    });
    await expect(checkbox).toHaveAccessibleDescription(
      "Anyone can find and save this recipe.",
    );
    await userEvent.click(canvas.getByText("Share with the community"));
    await expect(checkbox).toHaveAttribute("aria-checked", "true");
  },
};

export const HorizontalSwitch: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field orientation="horizontal">
        <Switch
          aria-labelledby="story-field-updates-title"
          aria-describedby="story-field-updates-desc"
          defaultChecked
        />
        <FieldContent>
          <FieldTitle id="story-field-updates-title">
            Product updates
          </FieldTitle>
          <FieldDescription id="story-field-updates-desc">
            Monthly product and release notes.
          </FieldDescription>
        </FieldContent>
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("switch", { name: "Product updates" });
    await expect(toggle).toHaveAccessibleDescription(
      "Monthly product and release notes.",
    );
  },
};

export const ExplicitIdsWin: Story = {
  render: () => (
    <div className="max-w-sm">
      <Field>
        <FieldLabel htmlFor="story-field-custom">Name</FieldLabel>
        <Input id="story-field-custom" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Name" })).toHaveAttribute(
      "id",
      "story-field-custom",
    );
  },
};

export const FieldSetWithLegend: Story = {
  render: () => (
    <div className="max-w-lg">
      <FieldSet>
        <FieldLegend>Account details</FieldLegend>
        <FieldDescription>We never show your email publicly.</FieldDescription>
        <FieldGroup>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <FieldControl
              render={
                <Input
                  type="email"
                  defaultValue="maria@example.com"
                  autoComplete="email"
                />
              }
            />
            <FieldDescription>Used for account notifications.</FieldDescription>
          </Field>
          <Field invalid>
            <FieldLabel>Handle</FieldLabel>
            <FieldControl render={<Input defaultValue="m" />} />
            <FieldError>Use at least three characters.</FieldError>
          </Field>
          <FieldSeparator>Preferences</FieldSeparator>
          <Field orientation="horizontal">
            <FieldControl render={<Checkbox defaultChecked />} />
            <FieldLabel>Email me new recipes</FieldLabel>
          </Field>
          <Field orientation="horizontal">
            <FieldControl render={<Checkbox />} />
            <FieldLabel>Weekly digest</FieldLabel>
          </Field>
        </FieldGroup>
      </FieldSet>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Account details" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: "Handle" }),
    ).toHaveAttribute("aria-invalid", "true");
    await expect(
      canvas.getByRole("textbox", { name: "Email" }),
    ).not.toHaveAttribute("aria-invalid");
    await expect(
      canvas.getByRole("checkbox", { name: "Weekly digest" }),
    ).toBeVisible();
  },
};

export const ResponsiveOrientation: Story = {
  render: () => (
    <FieldGroup className="max-w-2xl">
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel>Display name</FieldLabel>
          <FieldDescription>
            Stacks on narrow containers, sits beside the input on wide ones.
          </FieldDescription>
        </FieldContent>
        <FieldControl render={<Input defaultValue="Maria Rossi" />} />
      </Field>
      <Field orientation="responsive">
        <FieldContent>
          <FieldLabel>Location</FieldLabel>
          <FieldDescription>Optional.</FieldDescription>
        </FieldContent>
        <FieldControl render={<Input placeholder="City, country" />} />
      </Field>
    </FieldGroup>
  ),
};

export const ChoiceCards: Story = {
  render: () => (
    <FieldSet className="max-w-md">
      <FieldLegend variant="label">Meal plan reminders</FieldLegend>
      <FieldGroup className="gap-3">
        {[
          [
            "Evening before",
            "A shopping list and prep notes the night before you cook.",
            true,
          ],
          [
            "Morning of",
            "A reminder to thaw, marinate, or start the slow cooker.",
            false,
          ],
        ].map(([title, description, checked]) => (
          <FieldLabel key={title as string}>
            <Field orientation="horizontal">
              <Checkbox defaultChecked={checked as boolean} />
              <FieldContent>
                <FieldTitle>{title}</FieldTitle>
                <FieldDescription>{description}</FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
        ))}
      </FieldGroup>
    </FieldSet>
  ),
  play: async ({ canvas }) => {
    const morning = canvas.getByRole("checkbox", { name: /Morning of/ });
    await userEvent.click(
      canvas.getByText(
        "A reminder to thaw, marinate, or start the slow cooker.",
      ),
    );
    await expect(morning).toHaveAttribute("aria-checked", "true");
  },
};

export const LongContent: Story = {
  args: {
    label:
      "Anything else the cook should know before starting, such as equipment or substitutions",
    description:
      "This appears above the ingredient list on the recipe page. Mention special equipment (a stand mixer, a cast-iron pan), substitutions that work well, and anything that needs to happen the day before, like soaking beans or marinating.",
    invalid: true,
    error:
      "Notes must be under 500 characters. Move step-by-step instructions to the Steps section instead.",
  },
};
