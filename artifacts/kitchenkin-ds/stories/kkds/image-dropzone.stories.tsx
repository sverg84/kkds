import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { ImageDropzone, type ImageDropzoneProps } from "../../src";
import { IMAGES } from "../fixtures";

const liveText = (root: HTMLElement) =>
  [...root.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

/** A real image File built from an offline fixture (an SVG data URI). */
function fixtureFile(name = "carbonara.svg"): File {
  const svg = decodeURIComponent(IMAGES.carbonara.split(",")[1] ?? "");
  return new File([svg], name, { type: "image/svg+xml" });
}

/**
 * Picks a file the way the browser does after the native chooser closes: set
 * `input.files`, then fire `change`. `userEvent.upload` also clicks the input
 * first, and headless Linux Chromium (CI) ignored a second programmatic pick.
 */
function pickFile(input: HTMLInputElement, file: File) {
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

/** Keeps the selected file in state so picking and removing work in the canvas. */
function Controlled(props: ImageDropzoneProps) {
  const [file, setFile] = React.useState<File | null | undefined>(props.value);
  return (
    <div className="max-w-md">
      <ImageDropzone
        {...props}
        value={file}
        onValueChange={(next) => {
          setFile(next);
          props.onValueChange(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "KitchenKin/ImageDropzone",
  component: ImageDropzone,
  args: {
    onValueChange: fn(),
    label: "Recipe photo",
    maxSizeMb: 5,
  },
  argTypes: {
    label: { control: "text" },
    description: { control: "text" },
    accept: { control: "text" },
    maxSizeMb: { control: "number" },
    error: { control: "text" },
    existingImageUrl: { control: "text" },
    disabled: { control: "boolean" },
  },
  render: (args) => <Controlled {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          "Pick or drop a recipe photo, with preview, validation, and remove. A real file input (visually hidden but focusable) sits inside a visible label styled as the drop target, so Tab reaches it and Enter/Space opens the picker; drag-and-drop is an enhancement. The description and any error are linked with `aria-describedby`, and Remove returns focus to the input.",
      },
    },
  },
} satisfies Meta<typeof ImageDropzone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Empty: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Recipe photo");
    await expect(input).toHaveAttribute("type", "file");
    await expect(input).toHaveAccessibleDescription(/up to 5 MB/);
    await userEvent.tab();
    await expect(input).toHaveFocus();
  },
};

export const WithExistingImage: Story = {
  args: { existingImageUrl: IMAGES.carbonara },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Remove photo" }),
    ).toBeVisible();
    await expect(canvas.getByText("Replace photo")).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true, existingImageUrl: IMAGES.salad },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Recipe photo")).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Remove photo" }),
    ).toBeDisabled();
  },
};

export const WithError: Story = {
  args: { error: "Upload failed. Check your connection and try again." },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Recipe photo");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(/Upload failed/);
  },
};

export const CustomCopy: Story = {
  args: {
    label: "Cover image",
    description: "Landscape photos look best. PNG or JPG up to 2 MB.",
    accept: "image/png,image/jpeg",
    maxSizeMb: 2,
  },
};

export const PickPreviewAndRemove: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText<HTMLInputElement>("Recipe photo");

    // Validation: a non-image is rejected, flagged, and announced.
    pickFile(input, new File(["notes"], "notes.txt", { type: "text/plain" }));
    // The change event re-renders asynchronously; slower CI machines need the wait.
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    await waitFor(() =>
      expect(input).toHaveAccessibleDescription(
        /notes\.txt isn't a supported image type/,
      ),
    );
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("isn't a supported image type"),
    );

    // A real image previews, clears the error, and is announced.
    pickFile(input, fixtureFile());
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenCalledWith(expect.any(File)),
    );
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"));
    await waitFor(() =>
      expect(liveText(canvasElement)).toContain("carbonara.svg selected."),
    );
    await waitFor(() =>
      expect(canvasElement.querySelector("img")).toHaveAttribute("alt", ""),
    );

    // Remove returns focus to the input.
    await userEvent.click(canvas.getByRole("button", { name: "Remove photo" }));
    await waitFor(() => expect(input).toHaveFocus());
    await waitFor(() =>
      expect(args.onValueChange).toHaveBeenLastCalledWith(null),
    );
    await waitFor(() => expect(canvasElement.querySelector("img")).toBeNull());
  },
};
