import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { Camera, ImagePlus, Trash2 } from "lucide-react-native";
import { Button } from "../primitives/button";
import { FieldError } from "../primitives/form";
import { Text } from "../primitives/text";
import { RecipeImage, type RecipeImageProps } from "./display";

export interface ImagePickerFieldProps {
  /** The chosen or existing photo's URI, or `null` for none. */
  imageUri?: string | null;
  /**
   * Opens the photo library. The app picks the image (e.g. with
   * `expo-image-picker`) and updates `imageUri`; KKDS has no Expo dependency.
   */
  onPickFromLibrary: () => void | Promise<void>;
  /** Opens the camera. Omit to hide "Take photo" (e.g. no camera). */
  onTakePhoto?: () => void | Promise<void>;
  /** Clears the photo. Omit to hide "Remove". */
  onRemove?: () => void;
  /** Default: "Photo". */
  label?: string;
  description?: string;
  error?: string | null;
  /** Busy while the app processes or uploads the image. */
  loading?: boolean;
  disabled?: boolean;
  renderImage?: RecipeImageProps["renderImage"];
  style?: StyleProp<ViewStyle>;
}

/**
 * ImagePickerField
 *
 * The native counterpart of ImageDropzone: a preview of the recipe photo
 * with Choose photo, Take photo and Remove buttons. The app owns picking,
 * permissions and conversion; this owns layout, states and labels.
 */
export function ImagePickerField({
  imageUri,
  onPickFromLibrary,
  onTakePhoto,
  onRemove,
  label = "Photo",
  description,
  error,
  loading = false,
  disabled = false,
  renderImage,
  style,
}: ImagePickerFieldProps) {
  const hasImage = Boolean(imageUri);
  const [busy, setBusy] = React.useState<"library" | "camera" | null>(null);
  const run = async (
    which: "library" | "camera",
    action?: () => void | Promise<void>,
  ) => {
    if (!action) return;
    setBusy(which);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  };
  const inactive = disabled || loading || busy !== null;

  return (
    <View style={[styles.field, style]}>
      <View aria-hidden style={styles.text}>
        <Text size="sm" weight="medium">
          {label}
        </Text>
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      <RecipeImage
        src={imageUri}
        alt={hasImage ? `${label}: selected photo` : ""}
        placeholderLabel="No photo yet"
        renderImage={renderImage}
      />
      <View style={styles.actions}>
        <Button
          variant="outline"
          icon={ImagePlus}
          loading={busy === "library" || (loading && busy === null)}
          disabled={inactive}
          aria-label={
            hasImage
              ? `Replace ${label.toLowerCase()} from library`
              : `Choose ${label.toLowerCase()} from library`
          }
          onPress={() => run("library", onPickFromLibrary)}
        >
          {hasImage ? "Replace" : "Choose photo"}
        </Button>
        {onTakePhoto ? (
          <Button
            variant="outline"
            icon={Camera}
            loading={busy === "camera"}
            disabled={inactive}
            onPress={() => run("camera", onTakePhoto)}
          >
            Take photo
          </Button>
        ) : null}
        {hasImage && onRemove ? (
          <Button
            variant="ghost"
            icon={Trash2}
            disabled={inactive}
            aria-label={`Remove ${label.toLowerCase()}`}
            onPress={onRemove}
          >
            Remove
          </Button>
        ) : null}
      </View>
      <FieldError message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  text: { gap: 2 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
