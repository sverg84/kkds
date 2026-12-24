import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { Heart, Plus } from "lucide-react-native";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button, type ButtonSize, type ButtonVariant } from "../../src";

const VARIANTS: ButtonVariant[] = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
];
const SIZES: ButtonSize[] = ["sm", "default", "lg"];

const meta = {
  title: "Primitives/Button",
  component: Button,
  args: { children: "Save recipe", onPress: fn() },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
    size: { control: "select", options: [...SIZES, "icon"] },
    icon: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component:
          "The web Button's variants and sizes on `Pressable`. Every size keeps a 44pt touch target (`hitSlop` for `sm`). Icon-only buttons need `aria-label`.",
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save recipe" }));
    await expect(args.onPress).toHaveBeenCalled();
  },
};

export const Variants: Story = {
  render: (args) => (
    <View style={{ gap: 12, alignItems: "flex-start" }}>
      {VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </View>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
      {SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
      <Button {...args} size="icon" icon={Plus} aria-label="Add recipe">
        {null}
      </Button>
    </View>
  ),
};

export const WithIcon: Story = {
  args: { icon: Heart, variant: "outline", children: "Favorite" },
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", {
      name: "Save recipe",
    });
    await expect(button).toHaveAttribute("aria-busy", "true");
    // A busy button ignores pointers too.
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true } };
