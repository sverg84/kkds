import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, within } from "storybook/test";
import { Heading, Text, type TextSize, type TextTone } from "../../src";

const SIZES: TextSize[] = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl"];
const TONES: TextTone[] = ["default", "muted", "primary", "destructive"];

const meta = {
  title: "Primitives/Typography",
  component: Text,
  args: { children: "Quicksand, from the KKDS type scale." },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Scale: Story = {
  render: () => (
    <View style={{ gap: 8 }}>
      {SIZES.map((size) => (
        <Text key={size} size={size}>
          {size}: Weeknight carbonara
        </Text>
      ))}
    </View>
  ),
};

export const Weights: Story = {
  render: () => (
    <View style={{ gap: 8 }}>
      {(["normal", "medium", "semibold", "bold"] as const).map((weight) => (
        <Text key={weight} weight={weight}>
          {weight}: Weeknight carbonara
        </Text>
      ))}
    </View>
  ),
};

export const Tones: Story = {
  render: () => (
    <View style={{ gap: 8 }}>
      {TONES.map((tone) => (
        <Text key={tone} tone={tone}>
          {tone}: Weeknight carbonara
        </Text>
      ))}
    </View>
  ),
};

export const Headings: Story = {
  render: () => (
    <View style={{ gap: 8 }}>
      <Heading level={1}>Recipes</Heading>
      <Heading level={2}>Ingredients</Heading>
      <Heading level={3}>For the sauce</Heading>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { level: 2, name: "Ingredients" }),
    ).toBeInTheDocument();
  },
};
