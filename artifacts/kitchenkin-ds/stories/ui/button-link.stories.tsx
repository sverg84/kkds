import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowLeft, ArrowRight, ExternalLink, Plus } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";

import { ButtonLink } from "../../src";

const VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "link",
  "destructive",
] as const;
const SIZES = ["sm", "default", "lg"] as const;

/** Stories never navigate the preview iframe away. */
const preventNavigation = (event: React.MouseEvent) => event.preventDefault();

const meta = {
  title: "Primitives/ButtonLink",
  component: ButtonLink,
  args: {
    href: "/recipes/new",
    children: "New recipe",
    onClick: fn(preventNavigation),
  },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
    size: { control: "radio", options: [...SIZES, "icon"] },
    href: { control: "text" },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A link styled as a button, for navigation ("New recipe", "Back to recipes"). Keeps the native link role, so it\'s announced as a link and opens with Enter (not Space). Pass your router\'s link through `render`. Links can\'t be disabled: render text or a disabled `Button` instead. Icon-only links need an `aria-label`.',
      },
    },
  },
} satisfies Meta<typeof ButtonLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => (
        <ButtonLink
          key={variant}
          {...args}
          variant={variant}
          href={`#${variant}`}
        >
          {variant[0].toUpperCase() + variant.slice(1)}
        </ButtonLink>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("link")).toHaveLength(VARIANTS.length);
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {VARIANTS.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          {SIZES.map((size) => (
            <ButtonLink key={size} {...args} variant={variant} size={size}>
              {size === "default"
                ? "Default"
                : size === "sm"
                  ? "Small"
                  : "Large"}
            </ButtonLink>
          ))}
          <ButtonLink
            {...args}
            variant={variant}
            size="icon"
            aria-label="Create a recipe"
          >
            <Plus />
          </ButtonLink>
        </div>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonLink {...args} href="/recipes" variant="ghost">
        <ArrowLeft aria-hidden /> Back to recipes
      </ButtonLink>
      <ButtonLink {...args} href="/recipes/new">
        <Plus aria-hidden /> New recipe
      </ButtonLink>
      <ButtonLink {...args} href="/shopping-list" variant="secondary">
        Shopping list <ArrowRight aria-hidden />
      </ButtonLink>
      <ButtonLink
        {...args}
        href="https://example.com/carbonara"
        variant="outline"
        target="_blank"
        rel="noreferrer"
      >
        Original recipe <ExternalLink aria-hidden />
        <span className="sr-only">(opens in a new tab)</span>
      </ButtonLink>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", {
        name: "Original recipe (opens in a new tab)",
      }),
    ).toHaveAttribute("target", "_blank");
  },
};

export const IconOnly: Story = {
  args: {
    size: "icon",
    variant: "outline",
    "aria-label": "Create a recipe",
    children: <Plus />,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Create a recipe" }),
    ).toBeVisible();
  },
};

/**
 * Has the link role (not button) and an href, is reached with Tab, and
 * activates with Enter but not Space, like any link.
 */
export const LinkSemantics: Story = {
  play: async ({ canvas, args }) => {
    const link = canvas.getByRole("link", { name: "New recipe" });
    await expect(link.tagName).toBe("A");
    await expect(link).toHaveAttribute("href", "/recipes/new");
    await expect(link).not.toHaveAttribute("role");
    await expect(link).toHaveAttribute("data-slot", "button-link");
    await expect(canvas.queryByRole("button")).toBeNull();

    await userEvent.tab();
    await expect(link).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(args.onClick).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};

/** Stand-in for a router link (next/link, React Router) passed through `render`. */
const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentProps<"a">
>(function RouterLink(props, ref) {
  return <a data-router-link="" ref={ref} {...props} />;
});

export const WithRouterLink: Story = {
  args: {
    href: undefined,
    variant: "outline",
    render: <RouterLink href="/recipes/pasta-carbonara" />,
    children: "View recipe",
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "View recipe" });
    await expect(link).toHaveAttribute("data-router-link");
    await expect(link).toHaveAttribute("href", "/recipes/pasta-carbonara");
    await expect(link).not.toHaveAttribute("role");
  },
};

export const LongLabel: Story = {
  args: { children: "Browse every recipe in the weeknight dinners collection" },
  render: (args) => (
    <div style={{ maxWidth: "20rem" }}>
      <ButtonLink {...args} />
    </div>
  ),
};
