import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Plus } from "lucide-react";
import { expect, waitFor } from "storybook/test";

import { AUTHOR, IMAGES } from "../fixtures";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "../../src";

const SIZES = ["sm", "default", "lg"] as const;

/** Decodes as an image error immediately: no network request. */
const BROKEN_IMAGE = "data:image/png;base64,bm90LWFuLWltYWdl";

const meta = {
  title: "Primitives/Avatar",
  component: Avatar,
  args: {
    size: "default",
  },
  argTypes: {
    size: { control: "radio", options: SIZES },
  },
  parameters: {
    docs: {
      description: {
        component:
          "A person's photo with initials as a fallback while it loads or when it fails. Give `AvatarImage` an `alt` with the person's name; when the name is already next to the avatar, use `alt=\"\"` so it isn't read twice.",
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src={IMAGES.portrait} alt="Maria Rossi" />
      <AvatarFallback>MR</AvatarFallback>
    </Avatar>
  ),
};

export const WithImage: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {SIZES.map((size) => (
        <Avatar key={size} {...args} size={size}>
          <AvatarImage src={IMAGES.portrait} alt="Maria Rossi" />
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getAllByRole("img", { name: "Maria Rossi" })).toHaveLength(
        3,
      ),
    );
  },
};

export const FallbackInitials: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {SIZES.map((size) => (
        <Avatar key={size} {...args} size={size}>
          <AvatarFallback>JK</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
};

/** A failed image falls back to the initials. */
export const BrokenImage: Story = {
  render: (args) => (
    <Avatar {...args} size="lg">
      <AvatarImage src={BROKEN_IMAGE} alt="Sam Okafor" />
      <AvatarFallback>SO</AvatarFallback>
    </Avatar>
  ),
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByText("SO")).toBeVisible());
    await expect(canvas.queryByRole("img")).toBeNull();
  },
};

/** Beside a visible name, the image is decorative (`alt=""`). */
export const WithName: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Avatar {...args} size="lg">
        <AvatarImage src={IMAGES.portrait} alt="" />
        <AvatarFallback>MR</AvatarFallback>
      </Avatar>
      <div className="grid text-sm">
        <span className="font-medium">{AUTHOR.displayName}</span>
        <span className="text-muted-foreground">{AUTHOR.subtitle}</span>
      </div>
    </div>
  ),
};

export const WithBadge: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      {SIZES.map((size) => (
        <Avatar key={size} {...args} size={size}>
          <AvatarImage src={IMAGES.portrait} alt="Maria Rossi, verified cook" />
          <AvatarFallback>MR</AvatarFallback>
          <AvatarBadge>
            <Check aria-hidden />
          </AvatarBadge>
        </Avatar>
      ))}
    </div>
  ),
};

export const Group: Story = {
  render: (args) => (
    <div className="flex flex-col gap-4">
      {SIZES.map((size) => (
        <AvatarGroup key={size}>
          <Avatar {...args} size={size}>
            <AvatarImage src={IMAGES.portrait} alt="Maria Rossi" />
            <AvatarFallback>MR</AvatarFallback>
          </Avatar>
          <Avatar {...args} size={size}>
            <AvatarFallback>JK</AvatarFallback>
          </Avatar>
          <Avatar {...args} size={size}>
            <AvatarImage src={BROKEN_IMAGE} alt="Sam Okafor" />
            <AvatarFallback>SO</AvatarFallback>
          </Avatar>
          <AvatarGroupCount>
            <span aria-hidden>+3</span>
            <span className="sr-only">and 3 more cooks</span>
          </AvatarGroupCount>
        </AvatarGroup>
      ))}
      <AvatarGroup>
        <Avatar {...args}>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>
          <Plus aria-hidden />
          <span className="sr-only">Invite a cook</span>
        </AvatarGroupCount>
      </AvatarGroup>
    </div>
  ),
};
