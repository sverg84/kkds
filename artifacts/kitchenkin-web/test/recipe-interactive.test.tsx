import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  FavoriteButton,
  ImageDropzone,
  IngredientEditor,
  LoadMore,
  RecipeSearchBar,
  ServingsStepper,
  TagPicker,
  ToastProvider,
  useToast,
  type IngredientEditorItem,
} from "../src";
import { expectNoAxeViolations } from "./axe";

const liveText = (container: Element) =>
  [...container.querySelectorAll("[aria-live]")]
    .map((el) => el.textContent)
    .join(" ");

describe("RecipeSearchBar", () => {
  function Harness({ onSubmit }: { onSubmit?: (v: string) => void }) {
    const [value, setValue] = React.useState("");
    return (
      <RecipeSearchBar
        value={value}
        onValueChange={setValue}
        onSubmit={onSubmit}
        statusMessage={value ? "2 recipes found" : ""}
      />
    );
  }

  it("is a search landmark, submits on Enter, and clears on Escape", async () => {
    const onSubmit = vi.fn();
    const { container } = render(<Harness onSubmit={onSubmit} />);
    expect(screen.getByRole("search")).toBeInTheDocument();

    const input = screen.getByRole("searchbox", { name: "Search recipes" });
    await userEvent.type(input, "pasta{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("pasta");
    expect(liveText(container)).toContain("2 recipes found");

    await userEvent.keyboard("{Escape}");
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    await expectNoAxeViolations(container);
  });

  it("returns focus to the input after the clear button", async () => {
    render(<Harness />);
    const input = screen.getByRole("searchbox");
    await userEvent.type(input, "soup");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    await waitFor(() => expect(input).toHaveFocus());
    expect(input).toHaveValue("");
  });
});

describe("FavoriteButton", () => {
  it("has a constant name and toggles aria-pressed", async () => {
    const { container } = render(<FavoriteButton recipeTitle="Carbonara" />);
    const button = screen.getByRole("button", {
      name: "Save Carbonara to favorites",
    });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Save Carbonara to favorites" }),
    ).toBe(button);
    expect(liveText(container)).toContain("Saved to favorites");
    await expectNoAxeViolations(container);
  });

  it("reverts and announces when the save fails", async () => {
    let reject!: () => void;
    const onPressedChange = () =>
      new Promise<void>((_, r) => {
        reject = () => r(new Error("offline"));
      });
    const { container } = render(
      <FavoriteButton
        recipeTitle="Carbonara"
        onPressedChange={onPressedChange}
      />,
    );
    const button = screen.getByRole("button");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    await act(async () => reject());
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(liveText(container)).toContain("Couldn't update favorites");
  });
});

describe("ServingsStepper", () => {
  it("labels its controls and announces button changes", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <ServingsStepper defaultValue={4} onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("textbox", { name: "Servings" })).toHaveValue("4");
    await userEvent.click(
      screen.getByRole("button", { name: "Increase servings" }),
    );
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    expect(liveText(container)).toContain("5 servings");
    await userEvent.click(
      screen.getByRole("button", { name: "Decrease servings" }),
    );
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    await expectNoAxeViolations(container);
  });
});

describe("TagPicker", () => {
  it("is a named group of toggles and submits selections", async () => {
    const { container } = render(
      <form>
        <TagPicker
          legend="Tags"
          name="tags"
          options={[
            { value: "WEEKNIGHT", label: "Weeknight" },
            { value: "SPICY", label: "Spicy" },
          ]}
        />
      </form>,
    );
    expect(screen.getByRole("group", { name: "Tags" })).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight} ");
    expect(screen.getByRole("button", { name: "Spicy" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const data = new FormData(container.querySelector("form")!);
    expect(data.getAll("tags")).toEqual(["SPICY"]);
    await expectNoAxeViolations(container);
  });
});

describe("IngredientEditor", () => {
  function Harness() {
    const [items, setItems] = React.useState<IngredientEditorItem[]>([
      { id: "a", amount: "400", unit: "g", name: "spaghetti" },
      { id: "b", amount: "4", unit: "", name: "egg yolks" },
    ]);
    return (
      <IngredientEditor ingredients={items} onIngredientsChange={setItems} />
    );
  }

  it("labels every field and names remove buttons", async () => {
    const { container } = render(<Harness />);
    expect(
      screen.getByRole("group", { name: "Ingredients" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Amount, ingredient 2" }),
    ).toHaveValue("4");
    expect(
      screen.getByRole("button", { name: "Remove ingredient 1: spaghetti" }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("manages focus and announces adds and removals", async () => {
    const { container } = render(<Harness />);

    await userEvent.click(
      screen.getByRole("button", { name: "Add ingredient" }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("textbox", { name: "Amount, ingredient 3" }),
      ).toHaveFocus(),
    );
    expect(liveText(container)).toContain("Ingredient 3 added");

    await userEvent.click(
      screen.getByRole("button", { name: "Remove ingredient 1: spaghetti" }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("textbox", { name: "Amount, ingredient 1" }),
      ).toHaveValue("4"),
    );
    expect(
      screen.getByRole("textbox", { name: "Amount, ingredient 1" }),
    ).toHaveFocus();
    expect(liveText(container)).toContain(
      "Ingredient 1 removed. 2 ingredients.",
    );

    // Removing the last row moves focus to the previous row.
    await userEvent.click(
      screen.getByRole("button", { name: /^Remove ingredient 2/ }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("textbox", { name: "Amount, ingredient 1" }),
      ).toHaveFocus(),
    );
    // minItems = 1: the last row cannot be removed.
    expect(
      screen.getByRole("button", { name: /^Remove ingredient 1/ }),
    ).toBeDisabled();
  });
});

describe("ImageDropzone", () => {
  const PNG_BYTES = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d,
  ]);
  const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0x10]);

  function Harness({ accept }: { accept?: string }) {
    const [file, setFile] = React.useState<File | null | undefined>();
    return (
      <ImageDropzone
        value={file}
        onValueChange={setFile}
        maxSizeMb={1}
        accept={accept}
      />
    );
  }

  it("validates, announces, previews, and restores focus on remove", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<Harness />);
    const input = screen.getByLabelText("Recipe photo");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAccessibleDescription(/up to 1 MB/);

    await user.upload(
      input,
      new File(["x"], "notes.txt", { type: "text/plain" }),
    );
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));
    expect(input).toHaveAccessibleDescription(
      /notes\.txt isn't a supported image type/,
    );
    expect(liveText(container)).toContain("isn't a supported image type");

    await user.upload(
      input,
      new File([PNG_BYTES], "pasta.png", { type: "image/png" }),
    );
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"));
    expect(liveText(container)).toContain("pasta.png selected.");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");

    await user.click(screen.getByRole("button", { name: "Remove photo" }));
    expect(input).toHaveFocus();
    expect(container.querySelector("img")).toBeNull();
    await expectNoAxeViolations(container);
  });

  it("refuses a file whose contents aren't the image its name claims", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = render(<Harness />);
    const input = screen.getByLabelText("Recipe photo");

    // A browser types a renamed text file by its new extension.
    await user.upload(
      input,
      new File(["just text"], "pasta.png", { type: "image/png" }),
    );
    await waitFor(() =>
      expect(input).toHaveAccessibleDescription(
        /pasta\.png isn't a supported image type/,
      ),
    );
    expect(container.querySelector("img")).toBeNull();
  });

  it("checks extension rules against the contents too", async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<Harness accept=".png,image/webp" />);
    const input = screen.getByLabelText("Recipe photo");

    await user.upload(
      input,
      new File([JPEG_BYTES], "pasta.png", { type: "image/png" }),
    );
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"));

    await user.upload(
      input,
      new File([PNG_BYTES], "pasta.png", { type: "image/png" }),
    );
    await waitFor(() => expect(input).not.toHaveAttribute("aria-invalid"));
  });

  it("refuses a file over the size limit without reading it", async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<Harness />);
    const input = screen.getByLabelText("Recipe photo");
    const big = new File([PNG_BYTES, new Uint8Array(1024 * 1024)], "big.png", {
      type: "image/png",
    });

    await user.upload(input, big);
    await waitFor(() =>
      expect(input).toHaveAccessibleDescription(/big\.png is larger than 1 MB/),
    );
  });
});

describe("LoadMore", () => {
  function Harness() {
    const [page, setPage] = React.useState(1);
    return (
      <LoadMore
        hasMore={page < 2}
        onLoadMore={() => setPage((p) => p + 1)}
        statusMessage={page > 1 ? "Loaded 12 more recipes" : ""}
        endMessage="You've seen every recipe."
      />
    );
  }

  it("announces pages and keeps focus when the button disappears", async () => {
    const { container } = render(<Harness />);
    await userEvent.click(
      screen.getByRole("button", { name: "Load more recipes" }),
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(liveText(container)).toContain("Loaded 12 more recipes");
    expect(document.activeElement).toHaveTextContent(
      "You've seen every recipe.",
    );
    await expectNoAxeViolations(container);
  });
});

describe("Toast", () => {
  function Trigger() {
    const toast = useToast();
    return (
      <Button onClick={() => toast.add({ title: "Recipe saved" })}>Save</Button>
    );
  }

  it("shows the message; Dismiss is reachable once focus enters the region", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findAllByText("Recipe saved")).not.toHaveLength(0);
    expect(
      screen.getByRole("region", { name: "Notifications" }),
    ).toBeInTheDocument();
    // Base UI hides the close button from AT until focus is in the toasts,
    // so "Dismiss" is not read with every announcement. F6 moves focus there.
    await userEvent.keyboard("{F6}");
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Dismiss notification" }),
      ).toBeInTheDocument(),
    );
  });
});
