---
"@sverg84/kkds-react": minor
---

`ImageDropzone` now checks a chosen or dropped file's contents, not just its name. A browser derives a file's MIME type from its extension, so a text file renamed to `pasta.png` used to pass `accept=".png"` (or `image/*`). The dropzone now reads the file's first bytes and refuses it, with the usual "isn't a supported image type" error, unless they are an image format that `accept` allows. An extension rule needs both the extension and matching contents. Recognised formats are JPEG, PNG, GIF, WebP, AVIF, HEIC/HEIF and BMP. Anything else is refused, including SVG under the default `image/*`. The size limit is checked first, so oversized files aren't read. This is a convenience for users, not a security boundary: servers must still validate uploads.
