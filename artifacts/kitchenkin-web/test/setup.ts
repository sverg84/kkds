import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { installMatchMedia } from "./color-scheme";

afterEach(() => {
  cleanup();
});

// jsdom gaps that Base UI and our components touch.
if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

// Node ships URL.createObjectURL, but it cannot read jsdom Blobs. Always mock.
globalThis.URL.createObjectURL = () => "blob:test";
globalThis.URL.revokeObjectURL = () => {};

// jsdom has no matchMedia; theme tests drive prefers-color-scheme through it.
// (Node-environment tests such as tokens.test.ts have no window.)
if (typeof window !== "undefined") installMatchMedia();
