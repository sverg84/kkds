// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  useRepeatableList,
  useServingsStepper,
  useTagSelection,
} from "../src/react";

function useList(initial: string[], minItems = 1) {
  const [items, setItems] = useState(initial);
  const list = useRepeatableList({
    items,
    onItemsChange: setItems,
    createItem: () => "",
    itemNoun: "step",
    describeItem: (item) => item,
    minItems,
  });
  return { items, list };
}

describe("useRepeatableList", () => {
  it("adds a row, announces it, and asks to focus it", () => {
    const { result } = renderHook(() => useList(["boil"]));
    act(() => result.current.list.add());
    expect(result.current.items).toEqual(["boil", ""]);
    expect(result.current.list.announcement.text).toBe("Step 2 added");
    expect(result.current.list.focusRequest).toEqual({
      index: 1,
      target: "field",
    });
    act(() => result.current.list.focusHandled());
    expect(result.current.list.focusRequest).toBeNull();
  });

  it("removes a row and moves focus to the row that took its place", () => {
    const { result } = renderHook(() => useList(["boil", "drain", "serve"]));
    act(() => result.current.list.rows[1]!.remove());
    expect(result.current.items).toEqual(["boil", "serve"]);
    expect(result.current.list.announcement.text).toBe(
      "Step 2 removed. 2 steps.",
    );
    expect(result.current.list.focusRequest).toEqual({
      index: 1,
      target: "field",
    });
  });

  it("keeps the last row when minItems is 1", () => {
    const { result } = renderHook(() => useList(["boil"]));
    expect(result.current.list.rows[0]!.canRemove).toBe(false);
  });

  it("moves a row, keeps its key, and focuses its Move button", () => {
    const { result } = renderHook(() => useList(["boil", "drain"]));
    const key = result.current.list.rows[1]!.key;
    expect(result.current.list.rows[1]!.moveUpLabel).toBe(
      "Move step 2 up: drain",
    );
    act(() => result.current.list.rows[1]!.moveUp());
    expect(result.current.items).toEqual(["drain", "boil"]);
    expect(result.current.list.rows[0]!.key).toBe(key);
    expect(result.current.list.announcement.text).toBe(
      "Moved drain up to step 1.",
    );
    expect(result.current.list.focusRequest).toEqual({
      index: 0,
      target: "move-up",
    });
    expect(result.current.list.rows[0]!.canMoveUp).toBe(false);
  });

  it("announces a repeated message again", () => {
    const { result } = renderHook(() => useList(["a", "b", "c"], 0));
    act(() => result.current.list.rows[0]!.remove());
    const first = result.current.list.announcement;
    act(() => result.current.list.add());
    act(() => result.current.list.rows[0]!.remove());
    expect(result.current.list.announcement.text).toBe(first.text);
    expect(result.current.list.announcement.id).not.toBe(first.id);
  });
});

describe("useServingsStepper", () => {
  it("steps within bounds and announces presses", () => {
    const onValueChange = vi.fn();
    const { result } = renderHook(() =>
      useServingsStepper({ defaultValue: 2, min: 1, max: 3, onValueChange }),
    );
    act(() => result.current.increment());
    expect(result.current.value).toBe(3);
    expect(result.current.canIncrement).toBe(false);
    expect(result.current.announcement.text).toBe("3 servings");
    act(() => result.current.increment());
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it("clamps typed values without announcing them", () => {
    const { result } = renderHook(() =>
      useServingsStepper({ defaultValue: 4, max: 10 }),
    );
    act(() => result.current.setText("40"));
    expect(result.current.value).toBe(10);
    act(() => result.current.setText("abc"));
    expect(result.current.value).toBe(10);
    expect(result.current.announcement.text).toBe("");
  });
});

describe("useTagSelection", () => {
  it("toggles tags in selection order", () => {
    const { result } = renderHook(() =>
      useTagSelection({ defaultValue: ["vegan"] }),
    );
    act(() => result.current.toggle("quick"));
    expect(result.current.selected).toEqual(["vegan", "quick"]);
    act(() => result.current.toggle("vegan"));
    expect(result.current.selected).toEqual(["quick"]);
    expect(result.current.isSelected("quick")).toBe(true);
  });
});
