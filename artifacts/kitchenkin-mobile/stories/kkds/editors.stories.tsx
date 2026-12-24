import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { View } from "react-native";
import { expect, userEvent, within } from "storybook/test";
import {
  ImagePickerField,
  IngredientEditor,
  StepEditor,
  toIngredientEditorEntries,
  toStepEditorItems,
  type IngredientEditorEntry,
  type StepEditorItem,
} from "../../src";
import { IMAGES, INGREDIENTS, STEPS } from "../fixtures";

const meta = {
  title: "KitchenKin/Editors",
  component: IngredientEditor,
  args: { ingredients: [], onIngredientsChange: () => undefined },
  parameters: {
    docs: {
      description: {
        component:
          "IngredientEditor, StepEditor (both on RepeatableFieldList) and ImagePickerField, for the recipe form. Rows move with buttons, not drag.",
      },
    },
  },
} satisfies Meta<typeof IngredientEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

function IngredientsDemo() {
  const [entries, setEntries] = React.useState<IngredientEditorEntry[]>(() =>
    toIngredientEditorEntries(INGREDIENTS),
  );
  return (
    <View style={{ maxWidth: 480 }}>
      <IngredientEditor<IngredientEditorEntry>
        ingredients={entries}
        onIngredientsChange={setEntries}
        sections
        withNote
        withOptional
        reorderable
      />
    </View>
  );
}

export const Ingredients: Story = {
  render: () => <IngredientsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Add ingredient" }),
    );
    await expect(
      canvas.getByLabelText("Name, ingredient 6"),
    ).toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("button", { name: "Move ingredient 1 down: spaghetti" }),
    );
    await expect(canvas.getByLabelText("Name, ingredient 2")).toHaveValue(
      "spaghetti",
    );
  },
};

function StepsDemo() {
  const [steps, setSteps] = React.useState<StepEditorItem[]>(() =>
    toStepEditorItems(STEPS.map((s) => s.instruction)),
  );
  return (
    <View style={{ maxWidth: 480 }}>
      <StepEditor steps={steps} onStepsChange={setSteps} reorderable />
    </View>
  );
}

export const Steps: Story = {
  render: () => <StepsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: /^Remove step 1/ }),
    );
    await expect(canvas.getAllByLabelText(/^Step \d$/)).toHaveLength(3);
  },
};

function PhotoDemo({ initial }: { initial: string | null }) {
  const [uri, setUri] = React.useState(initial);
  return (
    <View style={{ maxWidth: 420 }}>
      <ImagePickerField
        imageUri={uri}
        description="A photo of the finished dish."
        onPickFromLibrary={() => setUri(IMAGES.carbonara)}
        onTakePhoto={() => setUri(IMAGES.curry)}
        onRemove={() => setUri(null)}
      />
    </View>
  );
}

export const Photo: Story = {
  render: () => <PhotoDemo initial={null} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Choose photo from library" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Remove photo" }),
    ).toBeInTheDocument();
  },
};

export const PhotoWithError: Story = {
  render: () => (
    <View style={{ maxWidth: 420 }}>
      <ImagePickerField
        imageUri={IMAGES.carbonara}
        error="That file isn't an image."
        onPickFromLibrary={() => undefined}
        onRemove={() => undefined}
      />
    </View>
  ),
};
