import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Card,
  CardTitle,
  Checkbox,
  Empty,
  EmptyTitle,
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Spinner,
  ToggleGroup,
  ToggleGroupItem,
} from "../src";
import { expectNoAxeViolations } from "./axe";

describe("Spinner", () => {
  it("is a status region with a text label and a hidden icon", async () => {
    const { container } = render(<Spinner label="Loading recipes" />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Loading recipes");
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expectNoAxeViolations(container);
  });

  it("is fully hidden when decorative", () => {
    render(<Spinner decorative />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("Button loading", () => {
  it("stays focusable, sets aria-busy, and blocks clicks", async () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingText="Saving…" onClick={onClick}>
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Saving…" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();

    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    // The decorative spinner must not add a second status announcement.
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("Field wiring", () => {
  it("links label, description, error, and invalid state to the control", async () => {
    const { container } = render(
      <Field invalid>
        <FieldLabel>Handle</FieldLabel>
        <FieldControl render={<Input />} />
        <FieldDescription>Shown on your profile.</FieldDescription>
        <FieldError>Use at least three characters.</FieldError>
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Handle" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Shown on your profile. Use at least three characters.",
    );
    // A polite region, not role=alert (which fires on server-rendered errors).
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Use at least three characters.")).toHaveAttribute(
      "aria-live",
      "polite",
    );
    expect(container.querySelector("[data-slot=field]")).not.toHaveAttribute(
      "role",
    );
    await expectNoAxeViolations(container);
  });

  it("keeps an empty error region mounted and out of the description", () => {
    render(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <FieldControl render={<Input />} />
        <FieldError />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(document.querySelector("[data-slot=field-error]")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  it("lets explicit ids win", () => {
    render(
      <Field>
        <FieldLabel htmlFor="custom">Name</FieldLabel>
        <Input id="custom" />
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute(
      "id",
      "custom",
    );
  });
});

describe("InputGroup", () => {
  it("adds no unnamed group roles", async () => {
    const { container } = render(
      <InputGroup>
        <InputGroupAddon>@</InputGroupAddon>
        <InputGroupInput aria-label="Username" />
      </InputGroup>,
    );
    expect(screen.queryByRole("group")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("is a group when named", () => {
    render(
      <InputGroup aria-label="Search">
        <InputGroupInput aria-label="Query" />
      </InputGroup>,
    );
    expect(screen.getByRole("group", { name: "Search" })).toBeInTheDocument();
  });
});

describe("Headings", () => {
  it("CardTitle and EmptyTitle render as headings via render", () => {
    render(
      <>
        <Card>
          <CardTitle render={<h2 />}>Weeknight dinners</CardTitle>
        </Card>
        <Empty>
          <EmptyTitle render={<h2 />}>No recipes yet</EmptyTitle>
        </Empty>
      </>,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Weeknight dinners" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "No recipes yet" }),
    ).toBeInTheDocument();
  });
});

describe("Checkbox", () => {
  it("is labelled by a wrapping label and toggles with Space", async () => {
    const { container } = render(
      <label>
        <Checkbox /> Email me new recipes
      </label>,
    );
    const checkbox = screen.getByRole("checkbox", {
      name: "Email me new recipes",
    });
    expect(checkbox).not.toBeChecked();
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(checkbox).toBeChecked();
    await expectNoAxeViolations(container);
  });
});

describe("ToggleGroup", () => {
  it("has one tab stop and moves with arrow keys", async () => {
    render(
      <ToggleGroup aria-label="Meals" multiple>
        <ToggleGroupItem value="lunch">Lunch</ToggleGroupItem>
        <ToggleGroupItem value="dinner">Dinner</ToggleGroupItem>
      </ToggleGroup>,
    );
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Lunch" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    const dinner = screen.getByRole("button", { name: "Dinner" });
    expect(dinner).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(dinner).toHaveAttribute("aria-pressed", "true");
  });
});

describe("Alert", () => {
  it("maps live to status/alert roles and is silent by default", async () => {
    const { container, rerender } = render(
      <Alert>
        <AlertTitle>Demo mode</AlertTitle>
        <AlertDescription>Changes reset nightly.</AlertDescription>
      </Alert>,
    );
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    await expectNoAxeViolations(container);

    rerender(<Alert live="polite">Saved</Alert>);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");

    rerender(
      <Alert live="assertive" variant="destructive">
        Couldn't save
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save");
  });
});
