import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { CookingPot, Info, TriangleAlert } from "lucide-react-native";
import { expect, within } from "storybook/test";
import {
  Alert,
  Badge,
  Button,
  Card,
  Empty,
  Separator,
  Skeleton,
  Spinner,
  Text,
} from "../../src";

const meta = {
  title: "Primitives/Surfaces",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          "Card, Badge, Separator, Spinner, Skeleton, Empty and Alert.",
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CardStory: Story = {
  name: "Card",
  render: () => (
    <Card style={{ maxWidth: 360 }}>
      <Text weight="semibold">Weeknight dinners</Text>
      <Text size="sm" tone="muted">
        Twelve recipes that take under 30 minutes.
      </Text>
    </Card>
  ),
};

export const Badges: Story = {
  render: () => (
    <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline" icon={TriangleAlert} iconColor="destructiveText">
        With icon
      </Badge>
    </View>
  ),
};

export const SeparatorStory: Story = {
  name: "Separator",
  render: () => (
    <View style={{ gap: 12, maxWidth: 360 }}>
      <Text>Above</Text>
      <Separator />
      <Text>Below</Text>
    </View>
  ),
};

export const SpinnerStory: Story = {
  name: "Spinner",
  render: () => <Spinner label="Loading recipes" />,
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByLabelText("Loading recipes"),
    ).toBeInTheDocument();
  },
};

export const SkeletonStory: Story = {
  name: "Skeleton",
  render: () => (
    <View style={{ gap: 8, maxWidth: 360 }}>
      <Skeleton width="60%" height={24} />
      <Skeleton width="90%" />
      <Skeleton width="75%" />
    </View>
  ),
};

export const EmptyStory: Story = {
  name: "Empty",
  render: () => (
    <Empty
      icon={CookingPot}
      title="No recipes yet"
      description="Recipes you create show up here."
    >
      <Button>New recipe</Button>
    </Empty>
  ),
};

export const Alerts: Story = {
  render: () => (
    <View style={{ gap: 12, maxWidth: 480 }}>
      <Alert
        icon={Info}
        title="Demo mode"
        description="Sign-in and editing are turned off."
      />
      <Alert
        variant="destructive"
        icon={TriangleAlert}
        title="Couldn't save the recipe"
        description="Check your connection and try again."
      />
    </View>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("alert")).toHaveTextContent(
      "Couldn't save the recipe",
    );
  },
};
