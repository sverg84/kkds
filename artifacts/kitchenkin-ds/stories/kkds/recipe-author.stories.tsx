import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { RecipeAuthor } from "../../src";
import { AUTHOR } from "../fixtures";

const meta = {
  title: "KitchenKin/RecipeAuthor",
  component: RecipeAuthor,
  args: {
    name: AUTHOR.displayName,
    avatarUrl: AUTHOR.avatarUrl,
    subtitle: AUTHOR.subtitle,
    size: "default",
  },
  argTypes: {
    size: { control: "radio", options: ["default", "sm"] },
    href: { control: "text" },
    fallbackName: { control: "text" },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Avatar + name identity row. `default` (40px) for profile headers, `sm` (32px) inline on cards and lists. The avatar is decorative (`alt=""`, `aria-hidden`) because the name is visible text. With `href`, the whole row is one link named by the author\'s name. A missing name renders `fallbackName` with a generic avatar.',
      },
    },
  },
} satisfies Meta<typeof RecipeAuthor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-6">
      <RecipeAuthor {...args} size="default" />
      <RecipeAuthor {...args} size="sm" />
    </div>
  ),
};

/** Without an avatar URL, initials fill the avatar. */
export const NoAvatar: Story = {
  args: { avatarUrl: null },
  render: (args) => (
    <div className="flex flex-col gap-6">
      <RecipeAuthor {...args} size="default" />
      <RecipeAuthor {...args} size="sm" />
      <RecipeAuthor {...args} name="cher" subtitle={null} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("MR")).toHaveLength(2);
    await expect(canvas.getByText("C")).toBeInTheDocument();
  },
};

/** Users who never set a display name: the fallback name and a generic avatar. */
export const NullDisplayName: Story = {
  args: { name: null, avatarUrl: null, subtitle: "Joined in March" },
  render: (args) => (
    <div className="flex flex-col gap-6">
      <RecipeAuthor {...args} />
      <RecipeAuthor {...args} name="   " size="sm" />
      <RecipeAuthor
        {...args}
        fallbackName="A KitchenKin cook"
        subtitle={null}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Unknown cook")).toHaveLength(2);
    await expect(canvas.getByText("A KitchenKin cook")).toBeVisible();
  },
};

export const NoSubtitle: Story = {
  args: { subtitle: null },
};

export const WithLink: Story = {
  args: { href: "#profile/maria-rossi" },
  play: async ({ canvas }) => {
    // One link for the whole row, named by the visible name (and subtitle).
    const link = canvas.getByRole("link", { name: /^Maria Rossi/ });
    await expect(link).toHaveAttribute("href", "#profile/maria-rossi");
    await expect(canvas.getAllByRole("link")).toHaveLength(1);
    await expect(link).not.toHaveAccessibleName(/MR/);
  },
};

export const WithLinkSmall: Story = {
  args: { href: "#profile/maria-rossi", size: "sm", subtitle: null },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Maria Rossi" }),
    ).toBeVisible();
  },
};

/** `renderLink` swaps the anchor for a framework link (e.g. Next.js `Link`). */
export const RenderLink: Story = {
  args: {
    href: "#profile/maria-rossi",
    renderLink: ({ children, ...props }) => (
      <a {...props} data-router-link="true">
        {children}
      </a>
    ),
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /^Maria Rossi/ }),
    ).toHaveAttribute("data-router-link", "true");
  },
};

export const LongNameTruncates: Story = {
  args: {
    name: "Maria Alessandra Rossi-Bianchi della Valle",
    subtitle: "Home cook, recipe developer, and occasional food photographer",
  },
  render: (args) => (
    <div className="max-w-56">
      <RecipeAuthor {...args} />
    </div>
  ),
};
