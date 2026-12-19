---
"@sverg84/kkds-react": patch
---

`ImageDropzone`: when the browser reports a file with an empty MIME type (seen for SVGs on Linux Chromium), the `accept` check now falls back to the file extension for common image types (SVG, PNG, JPEG, GIF, WebP, AVIF). Before, those files were rejected as "isn't a supported image type".
