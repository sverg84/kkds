import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, within } from "storybook/test";
import {
  AllergenBadge,
  AllergenList,
  CategoryBadge,
  DietaryBadge,
  RecipeAuthor,
  RecipeImage,
  RecipeMetadata,
} from "../../src";
import { IMAGES } from "../fixtures";

const meta = {
  title: "KitchenKin/Recipe details",
  component: RecipeMetadata,
  parameters: {
    docs: {
      description: {
        component:
          "RecipeImage, RecipeMetadata, RecipeAuthor, and the category, allergen and dietary badges.",
      },
    },
  },
} satisfies Meta<typeof RecipeMetadata>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Metadata: Story = {
  args: {
    prepMinutes: 15,
    cookMinutes: 75,
    servings: 4,
    yieldLabel: "24 cookies",
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText("Cook: 1 hr 15 min"),
    ).toBeInTheDocument();
  },
};

export const Image: Story = {
  render: () => (
    <View style={{ gap: 16, maxWidth: 380 }}>
      <RecipeImage
        src={IMAGES.carbonara}
        alt="Pasta carbonara in a white bowl"
      />
      <RecipeImage alt="" />
    </View>
  ),
};

export const Author: Story = {
  render: () => (
    <View style={{ gap: 12 }}>
      <RecipeAuthor
        name="Maria Rossi"
        avatarUrl={IMAGES.portrait}
        subtitle="Home cook · 42 recipes"
      />
      <RecipeAuthor name={null} size="sm" />
      <RecipeAuthor name="Maria Rossi" onPress={() => undefined} />
    </View>
  ),
};

export const Badges: Story = {
  render: () => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      <CategoryBadge label="WEEKNIGHT" />
      <CategoryBadge label="ONE_POT" />
      <AllergenBadge tag="TREE_NUTS" />
      <AllergenBadge tag="DAIRY" />
      <DietaryBadge tag="VEGAN" />
      <DietaryBadge tag="GLUTEN_FREE" />
    </View>
  ),
};

export const Allergens: Story = {
  render: () => (
    <View style={{ gap: 16 }}>
      <AllergenList allergens={["EGGS", "DAIRY", "WHEAT"]} headingLevel={2} />
      <AllergenList allergens={["PEANUTS"]} variant="inline" />
      <AllergenList
        allergens={[]}
        headingLevel={2}
        title="Allergens"
        emptyText="No common allergens."
      />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("list", {
        name: "Contains: Eggs, Dairy, Wheat",
      }),
    ).toBeInTheDocument();
  },
};
