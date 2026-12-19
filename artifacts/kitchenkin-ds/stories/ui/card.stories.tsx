import type { Meta, StoryObj } from "@storybook/react-vite";
import { Clock, MoreHorizontal, Users } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";

import { IMAGES } from "../fixtures";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../src";

const meta = {
  title: "Primitives/Card",
  component: Card,
  args: {
    size: "default",
  },
  argTypes: {
    size: { control: "radio", options: ["default", "sm"] },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Groups related content and actions. `CardTitle` renders a `<div>`; pass `render={<h2 />}` (or the level that fits the page outline) so the card is reachable by heading navigation. `CardAction` sits top-right in the header.",
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle render={<h2 />}>Weekly meal plan</CardTitle>
        <CardDescription>Five dinners, one shopping list.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1">
          <li>Monday · Pasta Carbonara</li>
          <li>Tuesday · Mango Avocado Salad</li>
          <li>Wednesday · Chickpea Curry</li>
        </ul>
      </CardContent>
      <CardFooter className="gap-2">
        <Button size="sm">Shop ingredients</Button>
        <Button size="sm" variant="outline">
          Edit plan
        </Button>
      </CardFooter>
    </Card>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 2, name: "Weekly meal plan" }),
    ).toBeVisible();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-start gap-4">
      {(["default", "sm"] as const).map((size) => (
        <Card key={size} {...args} size={size} className="w-72">
          <CardHeader>
            <CardTitle render={<h2 />}>
              {size === "sm" ? "Small card" : "Default card"}
            </CardTitle>
            <CardDescription>Spacing scales with the size.</CardDescription>
          </CardHeader>
          <CardContent>Ready in 30 minutes. Serves 4.</CardContent>
          <CardFooter>
            <Button size="sm" variant="outline">
              View recipe
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  ),
};

/** `CardAction` sits beside the title, e.g. an overflow menu or badge. */
export const WithAction: Story = {
  render: (args) => {
    const onMore = fn();
    return (
      <Card {...args} className="max-w-sm">
        <CardHeader>
          <CardTitle render={<h2 />}>Pasta Carbonara</CardTitle>
          <CardDescription>Saved to “Weeknight dinners”</CardDescription>
          <CardAction>
            <Button
              variant="ghost"
              size="icon"
              aria-label="More actions for Pasta Carbonara"
              onClick={onMore}
            >
              <MoreHorizontal />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden /> 30 min
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="size-4" aria-hidden /> Serves 4
          </span>
        </CardContent>
      </Card>
    );
  },
  play: async ({ canvas }) => {
    const action = canvas.getByRole("button", {
      name: "More actions for Pasta Carbonara",
    });
    await userEvent.tab();
    await expect(action).toHaveFocus();
  },
};

export const WithBadgeAction: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle render={<h2 />}>Mango Avocado Salad</CardTitle>
        <CardDescription>Ready in 15 minutes</CardDescription>
        <CardAction>
          <Badge variant="secondary">Vegan</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        Bright, fresh, and full of tropical flavour. A weeknight salad that
        comes together in minutes.
      </CardContent>
    </Card>
  ),
};

/** A leading image sits flush with the card's top edge. */
export const WithImage: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <img
        src={IMAGES.carbonara}
        alt="A bowl of spaghetti carbonara"
        className="aspect-video w-full object-cover"
      />
      <CardHeader>
        <CardTitle render={<h2 />}>Pasta Carbonara</CardTitle>
        <CardDescription>
          Eggs, Pecorino, guanciale and black pepper.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <ButtonLink href="#recipe-pasta-carbonara" variant="outline" size="sm">
          View recipe
        </ButtonLink>
      </CardFooter>
    </Card>
  ),
};

export const HeaderAndFooterBorders: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader className="border-b">
        <CardTitle render={<h2 />}>Shopping list</CardTitle>
        <CardDescription>12 items from 3 recipes</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1">
          <li>400 g spaghetti</li>
          <li>150 g guanciale</li>
          <li>4 egg yolks</li>
        </ul>
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t">
        <Button size="sm" variant="ghost">
          Clear
        </Button>
        <Button size="sm">Share list</Button>
      </CardFooter>
    </Card>
  ),
};

export const ContentOnly: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardContent>
        Tip: let the pasta water cool for a minute before adding the eggs so
        they thicken without scrambling.
      </CardContent>
    </Card>
  ),
};
