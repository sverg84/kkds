/**
 * Image formats ImageDropzone can recognise from a file's first bytes. A
 * browser derives `File.type` from the file name, so renaming `notes.txt` to
 * `notes.png` makes it `image/png`: only the bytes say what a file really is.
 */
export type ImageFormat =
  | "image/jpeg"
  | "image/png"
  | "image/gif"
  | "image/webp"
  | "image/avif"
  | "image/heic"
  | "image/bmp";

/** Bytes needed to recognise every format above (the ISO-BMFF brands take the most). */
export const IMAGE_SIGNATURE_BYTES = 64;

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

const HEIC_BRANDS = new Set([
  "heic",
  "heix",
  "hevc",
  "hevx",
  "heim",
  "heis",
  "mif1",
  "msf1",
]);
const AVIF_BRANDS = new Set(["avif", "avis"]);

/** The image format in `bytes` (a file's start), or `null` if it isn't one ImageDropzone knows. */
export function detectImageFormat(bytes: Uint8Array): ImageFormat | null {
  const at = (offset: number, ...expected: number[]) =>
    bytes.length >= offset + expected.length &&
    expected.every((b, i) => bytes[offset + i] === b);

  if (at(0, 0xff, 0xd8, 0xff)) return "image/jpeg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image/png";
  if (ascii(bytes, 0, 6) === "GIF87a" || ascii(bytes, 0, 6) === "GIF89a")
    return "image/gif";
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP")
    return "image/webp";
  // "BM", reserved zeros, then a known DIB header size: "BM" alone is too
  // easy to hit with text.
  if (
    ascii(bytes, 0, 2) === "BM" &&
    at(6, 0, 0, 0, 0) &&
    [12, 40, 52, 56, 64, 108, 124].includes(bytes[14]!) &&
    at(15, 0, 0, 0)
  ) {
    return "image/bmp";
  }

  // AVIF and HEIC/HEIF are ISO-BMFF: an `ftyp` box with a major brand, then
  // compatible brands. AVIF files may use the generic `mif1` major brand, so
  // look for `avif` among all of them before deciding it's HEIF.
  if (ascii(bytes, 4, 4) === "ftyp") {
    const boxEnd = Math.min(
      bytes.length,
      ((bytes[0]! << 24) | (bytes[1]! << 16) | (bytes[2]! << 8) | bytes[3]!) >>>
        0,
    );
    const brands = [ascii(bytes, 8, 4)];
    for (let i = 16; i + 4 <= boxEnd; i += 4) brands.push(ascii(bytes, i, 4));
    if (brands.some((b) => AVIF_BRANDS.has(b))) return "image/avif";
    if (brands.some((b) => HEIC_BRANDS.has(b))) return "image/heic";
  }
  return null;
}

/** Formats each file extension may hold. */
const EXTENSION_FORMATS: Record<string, ImageFormat> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".jfif": "image/jpeg",
  ".pjpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".heif": "image/heic",
  ".bmp": "image/bmp",
};

/** MIME spellings that mean the same detected format. */
const MIME_FORMATS: Record<string, ImageFormat> = {
  "image/jpg": "image/jpeg",
  "image/pjpeg": "image/jpeg",
  "image/heif": "image/heic",
  "image/heic-sequence": "image/heic",
  "image/heif-sequence": "image/heic",
  "image/x-ms-bmp": "image/bmp",
};

/**
 * Whether a file with this name, whose bytes are `format`, satisfies an
 * `accept` string. Unlike the browser's picker filter, every rule is checked
 * against the real format: `.png` needs PNG bytes in a file named `.png`,
 * `image/png` needs PNG bytes, and `image/*` needs any recognised image.
 */
export function formatMatchesAccept(
  fileName: string,
  format: ImageFormat | null,
  accept: string,
): boolean {
  if (!format) return false;
  const name = fileName.toLowerCase();
  return accept.split(",").some((rule) => {
    const pattern = rule.trim().toLowerCase();
    if (!pattern) return false;
    if (pattern.startsWith(".")) {
      return name.endsWith(pattern) && EXTENSION_FORMATS[pattern] === format;
    }
    if (pattern.endsWith("/*")) return format.startsWith(pattern.slice(0, -1));
    return (MIME_FORMATS[pattern] ?? pattern) === format;
  });
}
