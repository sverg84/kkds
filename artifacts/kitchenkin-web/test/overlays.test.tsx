import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  ToastProvider,
  useToast,
} from "../src";
import { expectNoAxeViolations } from "./axe";

/** Elements a screen reader can't see but the Tab key still reaches. */
function hiddenTabbables() {
  return [...document.querySelectorAll<HTMLElement>("[aria-hidden=true]")]
    .flatMap((hidden) =>
      [hidden, ...hidden.querySelectorAll<HTMLElement>("*")].filter(
        (el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled,
      ),
    )
    .map(
      (el) => el.getAttribute("aria-label") ?? el.dataset.slot ?? el.tagName,
    );
}

describe("Select", () => {
  it("keeps SelectSeparator out of the listbox's accessibility tree", async () => {
    render(
      <Select defaultOpen>
        <SelectTrigger aria-label="Course">
          <SelectValue placeholder="Choose a dish" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Starters</SelectLabel>
            <SelectItem value="soup">Soup</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Mains</SelectLabel>
            <SelectItem value="stew">Stew</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    );
    const listbox = await screen.findByRole("listbox");
    expect(screen.queryByRole("separator")).toBeNull();
    const separator = listbox.querySelector("[data-slot=select-separator]");
    expect(separator).toHaveAttribute("aria-hidden", "true");
    await expectNoAxeViolations(listbox);
  });
});

describe("Combobox", () => {
  it.each([
    ["trigger", { showTrigger: true }],
    ["trigger and clear button", { showClear: true }],
  ])(
    "keeps the %s out of the Tab order while the popup hides them",
    async (_name, props) => {
      render(
        <>
          <Label htmlFor="cuisine">Cuisine</Label>
          <Combobox items={["Italian", "Thai"]} defaultValue="Italian">
            <ComboboxInput id="cuisine" {...props} />
            <ComboboxContent>
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </>,
      );
      const input = screen.getByRole("combobox", { name: "Cuisine" });
      await userEvent.click(input);
      await screen.findByRole("listbox");
      await waitFor(() =>
        expect(
          document.querySelector("[data-slot=input-group-addon]"),
        ).toHaveAttribute("aria-hidden", "true"),
      );
      expect(hiddenTabbables()).toEqual([]);
    },
  );
});

describe("Toast", () => {
  function Trigger() {
    const toast = useToast();
    return (
      <Button
        onClick={() =>
          toast.add({
            title: "Upload failed",
            description: "The photo is larger than 10 MB.",
            type: "error",
            priority: "high",
            actionProps: { children: "Retry" },
          })
        }
      >
        Upload
      </Button>
    );
  }

  it("takes a hidden high-priority toast out of the Tab order until F6", async () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Upload" }));
    const toast = await waitFor(() => {
      const el = document.querySelector<HTMLElement>("[data-slot=toast]");
      expect(el).not.toBeNull();
      return el!;
    });
    // Base UI announces it through a separate role="alert" and hides the toast
    // itself until focus enters the viewport.
    expect(toast).toHaveAttribute("aria-hidden", "true");
    expect(hiddenTabbables()).toEqual([]);

    await userEvent.keyboard("{F6}");
    await waitFor(() => expect(toast).not.toHaveAttribute("aria-hidden"));
    expect(toast).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("button", { name: "Retry" })).not.toHaveAttribute(
      "tabindex",
      "-1",
    );
  });
});
