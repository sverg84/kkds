import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, fn, userEvent, within } from "storybook/test";
import {
  FavoriteButton,
  Heading,
  RecipeCard,
  RecipeCardSkeleton,
} from "../../src";
import { CARBONARA, CURRY } from "../fixtures";

const meta = {
  title: "KitchenKin/RecipeCard",
  component: RecipeCard,
  args: { ...CARBONARA, onPress: fn() },
  argTypes: { action: { control: false }, renderImage: { control: false } },
  decorators: [
    (Story) => (
      // Cards default to level 3, under a section heading, as on a real screen.
      <View style={{ gap: 16, maxWidth: 380 }}>
        <Heading level={2}>Recipes</Heading>
        <Story />
      </View>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "The primary recipe unit. With `onPress` the card is one link; put controls such as `FavoriteButton` in `action`, which floats over the photo outside the link.",
      },
    },
  },
} satisfies Meta<typeof RecipeCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("link"));
    await expect(args.onPress).toHaveBeenCalled();
  },
};

export const WithFavorite: Story = {
  args: { action: <FavoriteButton recipeTitle={CARBONARA.title} /> },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const favorite = canvas.getByRole("switch", {
      name: `Save ${CARBONARA.title} to favorites`,
    });
    await userEvent.click(favorite);
    await expect(favorite).toHaveAttribute("aria-checked", "true");
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const NoPhoto: Story = { args: { ...CURRY, imageUrl: null } };

export const Minimal: Story = {
  args: {
    title: "Toast",
    description: null,
    tags: [],
    allergens: [],
    prepMinutes: null,
    cookMinutes: null,
    imageUrl: null,
  },
};

export const Skeleton: Story = { render: () => <RecipeCardSkeleton /> };
