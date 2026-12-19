"use client";

import * as React from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "../ui/button";
import { RecipeImage } from "./recipe-image";
import { cn } from "../../lib/utils";

export interface ImageDropzoneProps {
  /** Selected file (controlled). `null` clears. */
  value?: File | null;
  /** Called with the chosen file, or `null` when removed. */
  onValueChange: (file: File | null) => void;
  /** URL of an existing image (e.g. when editing a recipe) shown until replaced. */
  existingImageUrl?: string | null;
  /** Visible label. Default: "Recipe photo". */
  label?: string;
  /** Helper text, linked to the input. Default lists accepted size. */
  description?: React.ReactNode;
  /** Accepted types for the picker and drop validation. Default: "image/*". */
  accept?: string;
  /** Maximum file size in megabytes. Default: 10. */
  maxSizeMb?: number;
  /** An external error (e.g. upload failed), shown and announced like validation errors. */
  error?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

/** Image types by extension, for files the browser reports with no MIME type. */
const IMAGE_TYPES_BY_EXTENSION: Record<string, string> = {
  avif: "image/avif",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
};

/**
 * The file's MIME type. Some browser and OS combinations report an empty
 * `type` (seen for SVG on Linux Chromium), so fall back to the extension.
 */
function fileType(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  return IMAGE_TYPES_BY_EXTENSION[extension] ?? "";
}

function matchesAccept(file: File, accept: string): boolean {
  const type = fileType(file);
  return accept.split(",").some((rule) => {
    const pattern = rule.trim();
    if (!pattern) return false;
    if (pattern.startsWith(".")) return file.name.toLowerCase().endsWith(pattern.toLowerCase());
    if (pattern.endsWith("/*")) return type.startsWith(pattern.slice(0, -1));
    return type === pattern;
  });
}

/**
 * ImageDropzone
 *
 * Pick or drop a recipe photo, with preview and remove.
 *
 * **Accessibility:**
 * - A real `<input type="file">`, visually hidden but focusable, inside a
 *   visible `<label>` styled as the drop target — so Tab reaches it, Enter or
 *   Space opens the picker, and the label is its name. Drag-and-drop is an
 *   enhancement, never the only way.
 * - The description and any error are linked with `aria-describedby`;
 *   `aria-invalid` is set on error.
 * - The chosen file name and errors are announced politely.
 * - Remove returns focus to the input so keyboard users are not stranded.
 *
 * **`"use client"` boundary:** Required.
 */
export function ImageDropzone({
  value,
  onValueChange,
  existingImageUrl,
  label = "Recipe photo",
  description,
  accept = "image/*",
  maxSizeMb = 10,
  error: externalError,
  name,
  id,
  disabled,
  className,
}: ImageDropzoneProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const [dragging, setDragging] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!value) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const error = externalError ?? validationError;
  const shownImage = previewUrl ?? (value === null ? null : existingImageUrl);

  const chooseFile = (file: File | undefined) => {
    if (!file) return;
    if (!matchesAccept(file, accept)) {
      const message = `${file.name} isn't a supported image type.`;
      setValidationError(message);
      setAnnouncement(message);
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      const message = `${file.name} is larger than ${maxSizeMb} MB.`;
      setValidationError(message);
      setAnnouncement(message);
      return;
    }
    setValidationError(null);
    setAnnouncement(`${file.name} selected.`);
    onValueChange(file);
  };

  const remove = () => {
    if (inputRef.current) inputRef.current.value = "";
    setValidationError(null);
    setAnnouncement("Photo removed.");
    onValueChange(null);
    inputRef.current?.focus();
  };

  return (
    <div data-slot="image-dropzone" className={cn("flex flex-col gap-2", className)}>
      <span id={`${inputId}-label`} className="text-sm font-medium">
        {label}
      </span>

      {shownImage && (
        <div className="relative w-full max-w-sm">
          <RecipeImage src={shownImage} alt="" className="rounded-lg" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute top-2 right-2"
            onClick={remove}
            disabled={disabled}
          >
            <X aria-hidden="true" />
            Remove photo
          </Button>
        </div>
      )}

      <label
        htmlFor={inputId}
        data-dragging={dragging || undefined}
        aria-disabled={disabled || undefined}
        onDragOver={(e) => {
          if (disabled) return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          if (disabled) return;
          e.preventDefault();
          setDragging(false);
          chooseFile(e.dataTransfer.files[0]);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input px-6 py-8 text-center text-sm text-muted-foreground transition-colors",
          "hover:bg-muted/50 data-dragging:border-ring data-dragging:bg-muted",
          "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
          error && "border-destructive-text",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <ImagePlus aria-hidden="true" className="size-6 text-foreground" />
        <span>
          <span className="font-medium text-foreground">
            {shownImage ? "Replace photo" : "Choose a photo"}
          </span>{" "}
          or drag it here
        </span>
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="file"
          accept={accept}
          disabled={disabled}
          aria-labelledby={`${inputId}-label`}
          aria-describedby={[descriptionId, error ? errorId : null].filter(Boolean).join(" ")}
          aria-invalid={error ? true : undefined}
          className="sr-only"
          onChange={(e) => chooseFile(e.target.files?.[0])}
        />
      </label>

      <p id={descriptionId} className="text-sm text-muted-foreground">
        {description ?? `JPG, PNG, or WebP up to ${maxSizeMb} MB.`}
      </p>
      {error && (
        <p id={errorId} className="text-sm text-destructive-text">
          {error}
        </p>
      )}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {externalError ?? announcement}
      </span>
    </div>
  );
}
