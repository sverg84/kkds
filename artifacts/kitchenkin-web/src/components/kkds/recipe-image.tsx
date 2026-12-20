import type { ReactNode } from "react";
import { CookingPot } from "lucide-react";
import { cn } from "../../lib/utils";
import { AspectRatio } from "../ui/aspect-ratio";

export interface RecipeImageRenderProps {
  src: string;
  alt: string;
  priority: boolean;
  className: string;
}

export interface RecipeImageProps {
  /** URL of the food photograph. When omitted a warm branded placeholder is shown. */
  src?: string | null;
  /**
   * Accessible description of the image. Required.
   * Pass `alt=""` for intentionally decorative images (e.g. inside a
   * `RecipeCard`, where the visible title already names the recipe).
   */
  alt: string;
  /** Width-to-height ratio. Defaults to 16/9 — the standard card ratio in KitchenKin. */
  aspectRatio?: number;
  /**
   * Hint that this image is above the fold and should load eagerly.
   * Maps to the HTML `loading` attribute; has no effect on the placeholder.
   */
  priority?: boolean;
  /**
   * Accessible name for the placeholder when `src` is missing and `alt` is
   * not empty. Defaults to `"No photo: {alt}"` so screen-reader users are not
   * told a photo exists when it does not.
   */
  placeholderLabel?: string;
  className?: string;

  /**
   * Overrides only the underlying image renderer.
   * KKDS continues to own the aspect ratio, clipping, background, and sizing.
   */
  renderImage?: (props: RecipeImageRenderProps) => ReactNode;
}

/** Branded, self-contained placeholder art. Always hidden from assistive tech. */
function RecipeImagePlaceholder() {
  return (
    <div
      data-slot="recipe-image-placeholder"
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-secondary/25 text-secondary-foreground/50"
    >
      <CookingPot className="size-1/4 max-h-16 max-w-16" strokeWidth={1.5} />
    </div>
  );
}

/**
 * RecipeImage
 *
 * Aspect-ratio-constrained food photograph with object-cover framing and a
 * warm branded placeholder. Every recipe in KitchenKin uses this component on
 * both the card grid and the detail page, ensuring consistent framing regardless
 * of whether a photo exists.
 *
 * **When to use:** Any surface that displays a recipe's primary image.
 *
 * **When not to use:** Thumbnails for non-recipe content (use a plain `<img>`
 * or the AspectRatio primitive directly).
 *
 * **Accessibility:** Provide a meaningful `alt` (or `alt=""` when decorative).
 * Without `src`, an inline placeholder renders — no third-party request. It is
 * exposed as `role="img"` named by `placeholderLabel` (default
 * `"No photo: {alt}"`), or hidden entirely when `alt` is empty. The
 * placeholder also sits beneath real photos, so slow or failed loads show
 * brand art instead of an empty box.
 *
 * **RSC compatible:** Yes — no hooks or client-side interactivity.
 */
export function RecipeImage({
  src,
  alt,
  aspectRatio = 16 / 9,
  priority = false,
  placeholderLabel,
  className,
  renderImage,
}: RecipeImageProps) {
  const wrapperClassName = cn("relative overflow-hidden bg-muted", className);

  if (!src) {
    const label = alt ? (placeholderLabel ?? `No photo: ${alt}`) : undefined;
    return (
      <AspectRatio
        ratio={aspectRatio}
        className={wrapperClassName}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        <RecipeImagePlaceholder />
      </AspectRatio>
    );
  }

  const imageProps: RecipeImageRenderProps = {
    src,
    alt,
    priority,
    className: "relative h-full w-full object-cover",
  };

  return (
    <AspectRatio ratio={aspectRatio} className={wrapperClassName}>
      <RecipeImagePlaceholder />
      {renderImage ? (
        renderImage(imageProps)
      ) : (
        <img
          src={imageProps.src}
          alt={imageProps.alt}
          loading={priority ? "eager" : "lazy"}
          className={imageProps.className}
        />
      )}
    </AspectRatio>
  );
}
