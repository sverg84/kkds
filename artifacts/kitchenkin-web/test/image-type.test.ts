import { describe, expect, it } from "vitest";
import { detectImageFormat, formatMatchesAccept } from "../src/lib/image-type";

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(
    parts.flatMap((p) =>
      typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p,
    ),
  );

/** An ISO-BMFF `ftyp` box: size, "ftyp", major brand, minor version, compatible brands. */
const ftyp = (major: string, ...compatible: string[]) =>
  bytes(
    [0, 0, 0, 16 + 4 * compatible.length],
    "ftyp",
    major,
    [0, 0, 0, 0],
    ...compatible,
  );

describe("detectImageFormat", () => {
  it.each([
    ["JPEG", bytes([0xff, 0xd8, 0xff, 0xe1]), "image/jpeg"],
    ["PNG", bytes([0x89], "PNG", [0x0d, 0x0a, 0x1a, 0x0a]), "image/png"],
    ["GIF", bytes("GIF89a"), "image/gif"],
    ["WebP", bytes("RIFF", [0x24, 0, 0, 0], "WEBP"), "image/webp"],
    ["HEIC", ftyp("heic", "mif1", "heic"), "image/heic"],
    ["HEIF", ftyp("mif1", "mif1"), "image/heic"],
    ["AVIF", ftyp("avif", "mif1", "avif"), "image/avif"],
    [
      "AVIF with a mif1 major brand",
      ftyp("mif1", "avif", "mif1"),
      "image/avif",
    ],
    [
      "BMP",
      bytes(
        "BM",
        [0x36, 0, 0, 0],
        [0, 0, 0, 0],
        [0x36, 0, 0, 0],
        [40, 0, 0, 0],
      ),
      "image/bmp",
    ],
  ])("recognises %s", (_name, input, expected) => {
    expect(detectImageFormat(input)).toBe(expected);
  });

  it.each([
    ["text", bytes("just some text")],
    ["text that starts with BM", bytes("BMW owners' manual")],
    ["an SVG", bytes('<svg xmlns="http://www.w3.org/2000/svg">')],
    ["an MP4", ftyp("isom", "isom", "mp41")],
    ["a truncated PNG", bytes([0x89], "PNG")],
    ["nothing", bytes()],
  ])("returns null for %s", (_name, input) => {
    expect(detectImageFormat(input)).toBeNull();
  });
});

describe("formatMatchesAccept", () => {
  it("needs both the extension and the contents for an extension rule", () => {
    expect(formatMatchesAccept("Pasta.PNG", "image/png", ".png")).toBe(true);
    expect(formatMatchesAccept("pasta.png", "image/jpeg", ".png")).toBe(false);
    expect(formatMatchesAccept("pasta.jpg", "image/png", ".png")).toBe(false);
    expect(formatMatchesAccept("pasta.heif", "image/heic", ".heic,.heif")).toBe(
      true,
    );
  });

  it("matches MIME rules, and their aliases, on the contents", () => {
    expect(formatMatchesAccept("photo", "image/jpeg", "image/jpg")).toBe(true);
    expect(formatMatchesAccept("photo", "image/heic", "image/heif")).toBe(true);
    expect(formatMatchesAccept("photo", "image/png", "image/webp")).toBe(false);
    expect(formatMatchesAccept("photo", "image/webp", "image/*")).toBe(true);
  });

  it("refuses anything unrecognised, even under image/*", () => {
    expect(formatMatchesAccept("logo.svg", null, "image/*")).toBe(false);
    expect(formatMatchesAccept("logo.svg", null, ".svg")).toBe(false);
  });
});
