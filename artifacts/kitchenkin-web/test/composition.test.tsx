import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Button,
  ButtonLink,
  FavoriteButton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../src";
import { expectNoAxeViolations } from "./axe";

/** Stands in for a router link such as next/link: renders an <a> and forwards props. */
const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentProps<"a">
>(function RouterLink(props, ref) {
  return <a data-router-link="" ref={ref} {...props} />;
});

describe("ButtonLink", () => {
  it("is a link, not a button, with button styling", async () => {
    const { container } = render(
      <ButtonLink href="/recipes/new">New recipe</ButtonLink>,
    );
    const link = screen.getByRole("link", { name: "New recipe" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/recipes/new");
    expect(link).not.toHaveAttribute("role");
    expect(link).toHaveAttribute("data-slot", "button-link");
    expect(link.className).toContain("bg-primary");
    expect(screen.queryByRole("button")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("renders a router link via render and merges classes", async () => {
    const { container } = render(
      <ButtonLink
        variant="outline"
        size="sm"
        className="w-full"
        render={<RouterLink href="/r/1" />}
      >
        View recipe
      </ButtonLink>,
    );
    const link = screen.getByRole("link", { name: "View recipe" });
    expect(link).toHaveAttribute("data-router-link");
    expect(link).toHaveAttribute("href", "/r/1");
    expect(link).not.toHaveAttribute("role");
    expect(link.className).toContain("w-full");
    expect(link.className).toContain("min-h-8");
    await expectNoAxeViolations(container);
  });

  it("is reached with Tab and keeps the link's own activation", async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(
      <ButtonLink href="/x" onClick={onClick}>
        Go
      </ButtonLink>,
    );
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Go" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Button with a link render", () => {
  afterEach(() => vi.restoreAllMocks());

  it("warns in development and points to ButtonLink", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <Button render={<RouterLink href="/x" />} nativeButton={false}>
        Go
      </Button>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("ButtonLink"));
  });

  it("does not warn for ordinary buttons", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Button>Save</Button>);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe("FavoriteButton showLabel", () => {
  it("shows constant visible text; state is aria-pressed and the icon", async () => {
    const { container } = render(
      <FavoriteButton recipeTitle="Carbonara" showLabel />,
    );
    const button = screen.getByRole("button", { name: "Favorite Carbonara" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).not.toHaveAttribute("aria-label");
    const heart = button.querySelector("svg");
    expect(heart).not.toHaveClass("fill-current");

    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    // Same name and visible text when pressed — never "Favorited".
    expect(button).toHaveAccessibleName("Favorite Carbonara");
    expect(button).toHaveTextContent("Favorite Carbonara");
    expect(button.querySelector("svg")).toHaveClass("fill-current");
    await expectNoAxeViolations(container);
  });

  it("accepts custom visible text and stays icon-only by default", () => {
    render(
      <>
        <FavoriteButton recipeTitle="Soup" showLabel visibleLabel="Save" />
        <FavoriteButton recipeTitle="Stew" />
      </>,
    );
    expect(
      screen.getByRole("button", { name: "Save Soup" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save Stew to favorites" }),
    ).toHaveAttribute("aria-label");
  });
});

describe("Tabs activation", () => {
  function Example({ activateOnFocus }: { activateOnFocus?: boolean }) {
    return (
      <Tabs defaultValue="recipes">
        <TabsList aria-label="Profile" activateOnFocus={activateOnFocus}>
          <TabsTrigger value="recipes">Recipes</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
        </TabsList>
        <TabsContent value="recipes">My recipes</TabsContent>
        <TabsContent value="favorites">My favorites</TabsContent>
      </Tabs>
    );
  }

  it("selects with arrow keys by default (automatic activation)", async () => {
    const { container } = render(<Example />);
    await userEvent.tab();
    expect(screen.getByRole("tab", { name: "Recipes" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    const favorites = screen.getByRole("tab", { name: "Favorites" });
    expect(favorites).toHaveFocus();
    expect(favorites).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("My favorites");
    await expectNoAxeViolations(container);
  });

  it("supports manual activation with activateOnFocus={false}", async () => {
    render(<Example activateOnFocus={false} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    const favorites = screen.getByRole("tab", { name: "Favorites" });
    expect(favorites).toHaveFocus();
    expect(favorites).toHaveAttribute("aria-selected", "false");
    await userEvent.keyboard("{Enter}");
    expect(favorites).toHaveAttribute("aria-selected", "true");
  });
});
