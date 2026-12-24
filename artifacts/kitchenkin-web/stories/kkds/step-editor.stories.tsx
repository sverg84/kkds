import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import {
  StepEditor,
  toStepEditorItems,
  type RepeatableFieldRowErrors,
  type StepEditorItem,
  type StepEditorProps,
} from "../../src";
import { STEPS } from "../fixtures";

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

const FILLED: StepEditorItem[] = STEPS.map(({ instruction }) => ({
  instruction,
}));

function stepErrors(step: StepEditorItem): RepeatableFieldRowErrors {
  return {
    instruction: step.instruction.trim()
      ? step.instruction.trim().length < 8
        ? "Add a little more detail."
        : undefined
      : "Describe this step.",
  };
}

/** Holds the rows in state so typing, Add, and Remove work in the canvas. */
function Controlled(props: StepEditorProps) {
  const [steps, setSteps] = React.useState<StepEditorItem[]>([...props.steps]);
  return (
    <div className="max-w-xl">
      <StepEditor
        {...props}
        steps={steps}
        onStepsChange={(next) => {
          setSteps(next);
          props.onStepsChange(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "KitchenKin/StepEditor",
  component: StepEditor,
  args: {
    steps: FILLED,
    onStepsChange: fn(),
    legend: "Instructions",
    minItems: 1,
  },
  argTypes: {
    legend: { control: "text" },
    description: { control: "text" },
    minItems: { control: "number" },
    reorderable: { control: "boolean" },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Numbered instruction rows on top of `RepeatableFieldList`. Each textarea is named "Step 3" (the visible number is decorative), remove buttons include the start of the step text, and row errors are linked to the textarea and announced politely.',
      },
    },
  },
} satisfies Meta<typeof StepEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Empty: Story = {
  args: {
    steps: [{ instruction: "" }],
    description: "One action per step reads best while cooking.",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Instructions" }),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("textbox", { name: "Step 1" })).toHaveValue(
      "",
    );
    await expect(
      canvas.getByRole("button", { name: "Remove step 1" }),
    ).toBeDisabled();
  },
};

export const Filled: Story = {
  play: async ({ canvas }) => {
    // Long steps are shortened in the Remove button's name.
    await expect(
      canvas.getByRole("button", {
        name: /^Remove step 1: Bring a large pot of .*…$/,
      }),
    ).toBeInTheDocument();
  },
};

/** KitchenKin stores instructions as strings; `toStepEditorItems` wraps them. */
export const FromStrings: Story = {
  args: {
    steps: toStepEditorItems([
      "Preheat the oven to 200°C.",
      "Toss the vegetables with oil and salt.",
      "Roast for 35 minutes, turning once.",
    ]),
  },
};

export const RowErrors: Story = {
  args: {
    steps: [
      { instruction: "Boil the pasta in salted water." },
      { instruction: "" },
      { instruction: "Stir" },
    ],
    getRowErrors: stepErrors,
  },
  play: async ({ canvas }) => {
    const step2 = canvas.getByRole("textbox", { name: "Step 2" });
    await expect(step2).toHaveAttribute("aria-invalid", "true");
    await expect(step2).toHaveAccessibleDescription("Describe this step.");
    await expect(
      canvas.getByRole("textbox", { name: "Step 3" }),
    ).toHaveAccessibleDescription("Add a little more detail.");
    await expect(
      canvas.getByRole("textbox", { name: "Step 1" }),
    ).not.toHaveAttribute("aria-invalid");

    await userEvent.type(step2, "Crisp the guanciale.");
    await expect(step2).not.toHaveAttribute("aria-invalid");
  },
};

export const AddAndRemove: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Add step" }));
    const step5 = await canvas.findByRole("textbox", { name: "Step 5" });
    await waitFor(() => expect(step5).toHaveFocus());
    await userEvent.keyboard("Serve at once.");
    await expect(args.onStepsChange).toHaveBeenLastCalledWith(
      expect.arrayContaining([{ instruction: "Serve at once." }]),
    );

    // Removing the last row moves focus to the previous row.
    await userEvent.click(
      canvas.getByRole("button", { name: /^Remove step 5/ }),
    );
    await waitFor(() =>
      expect(canvas.getByRole("textbox", { name: "Step 4" })).toHaveFocus(),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("Step 5 removed. 4 steps."),
    );
  },
};

/** `reorderable`: Move up / Move down on each step, keyboard-friendly. */
export const Reorder: Story = {
  args: { reorderable: true },
  play: async ({ canvasElement, canvas, args }) => {
    const step2Text = FILLED[1]!.instruction;
    await expect(
      canvas.getByRole("button", { name: /^Move step 4 down/ }),
    ).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(
      canvas.getByRole("button", { name: /^Move step 2 up/ }),
    );
    await waitFor(() =>
      expect(canvas.getByRole("textbox", { name: "Step 1" })).toHaveValue(
        step2Text,
      ),
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /^Move step 1 up/ }),
      ).toHaveFocus(),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toMatch(/Moved .* up to step 1\./),
    );
    await expect(args.onStepsChange).toHaveBeenLastCalledWith([
      FILLED[1],
      FILLED[0],
      FILLED[2],
      FILLED[3],
    ]);
  },
};
