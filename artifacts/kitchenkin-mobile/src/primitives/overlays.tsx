import * as React from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Check, ChevronDown } from "lucide-react-native";
import { useKkdsTheme, withAlpha } from "../theme/theme";
import { Button } from "./button";
import { Icon } from "./icon";
import { Heading, Text } from "./text";

// ─── Dialog ───────────────────────────────────────────────────────────────────

export interface DialogProps {
  open: boolean;
  /** Called on the backdrop, the Android back button, and `close`. */
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  /** Buttons along the bottom. */
  footer?: React.ReactNode;
  /** Whether tapping the backdrop closes it. Default: true. */
  dismissible?: boolean;
}

/**
 * Dialog
 *
 * A centered modal card on a dimmed backdrop (`Modal`, `aria-modal`). The
 * title is a heading, so screen readers land on it when the dialog opens.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  dismissible = true,
}: DialogProps) {
  const theme = useKkdsTheme();
  return (
    <Modal
      visible={open}
      transparent
      // react-native-web keeps a fading-out modal mounted with a stray
      // aria-modal; the web build closes it at once instead.
      animationType={Platform.OS === "web" ? "none" : "fade"}
      onRequestClose={() => onOpenChange(false)}
      statusBarTranslucent
      // Names the dialog element react-native-web renders for the modal.
      {...({ "aria-label": title } as object)}
    >
      <View style={styles.backdropRoot}>
        <Pressable
          aria-label="Close dialog"
          role="button"
          disabled={!dismissible}
          onPress={() => onOpenChange(false)}
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: withAlpha("#000000", 0.5) },
          ]}
        />
        <View
          // iOS: VoiceOver stays inside the dialog.
          accessibilityViewIsModal
          style={[
            styles.dialog,
            {
              backgroundColor: theme.colors.popover,
              borderColor: theme.colors.border,
              borderRadius: theme.tokens.radius.xl,
            },
          ]}
        >
          <Heading level={2} size="lg">
            {title}
          </Heading>
          {description ? (
            <Text size="sm" tone="muted">
              {description}
            </Text>
          ) : null}
          {children}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

export interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Confirm button text, e.g. "Delete recipe". */
  confirmLabel: string;
  /** Default: "Cancel". */
  cancelLabel?: string;
  /** Use the destructive button for irreversible actions. */
  destructive?: boolean;
  /** Called on confirm. Return a promise to show the busy state until it settles. */
  onConfirm: () => void | Promise<void>;
}

/**
 * AlertDialog
 *
 * Asks the user to confirm. The backdrop doesn't dismiss it: Cancel or the
 * Android back button do.
 */
export function AlertDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
}: AlertDialogProps) {
  const [busy, setBusy] = React.useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next);
      }}
      title={title}
      description={description}
      dismissible={false}
      footer={
        <>
          <Button
            variant="outline"
            disabled={busy}
            onPress={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "default"}
            loading={busy}
            onPress={async () => {
              setBusy(true);
              try {
                await onConfirm();
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

// ─── Select ───────────────────────────────────────────────────────────────────

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
}

export interface SelectProps<V extends string = string> {
  label: string;
  value: V | null;
  onValueChange: (value: V) => void;
  options: readonly SelectOption<V>[];
  /** Shown when nothing is selected. Default: "Select…". */
  placeholder?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Select
 *
 * A button that opens a dialog of options. The button reads its label and
 * the current choice; options are radio buttons.
 */
export function Select<V extends string = string>({
  label,
  value,
  onValueChange,
  options,
  placeholder = "Select…",
  disabled,
  style,
}: SelectProps<V>) {
  const theme = useKkdsTheme();
  const [open, setOpen] = React.useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View style={[styles.select, style]}>
      <Text size="sm" weight="medium" aria-hidden>
        {label}
      </Text>
      <Pressable
        role="button"
        aria-label={`${label}: ${selected?.label ?? "none selected"}`}
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[
          styles.selectTrigger,
          {
            borderColor: theme.colors.input,
            borderRadius: theme.tokens.radius.md,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <Text size="base" tone={selected ? "default" : "muted"}>
          {selected?.label ?? placeholder}
        </Text>
        <Icon icon={ChevronDown} color="mutedForeground" />
      </Pressable>
      <Dialog open={open} onOpenChange={setOpen} title={label}>
        <ScrollView
          role="radiogroup"
          aria-label={label}
          style={styles.selectList}
        >
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <Pressable
                key={option.value}
                role="radio"
                aria-checked={checked}
                onPress={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.selectOption,
                  {
                    borderRadius: theme.tokens.radius.md,
                    backgroundColor: pressed
                      ? theme.colors.muted
                      : "transparent",
                  },
                ]}
              >
                <Text size="base" weight={checked ? "semibold" : "normal"}>
                  {option.label}
                </Text>
                {checked ? <Icon icon={Check} color="primaryText" /> : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </Dialog>
    </View>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

export interface AvatarProps {
  /** Person's name: the image's alt text and the source of the initials. */
  name: string;
  imageUrl?: string | null;
  /** Diameter. Default: 40. */
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Initials for an avatar fallback: "Ada Lovelace" → "AL". */
export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    parts.length > 1
      ? [parts[0]![0], parts[parts.length - 1]![0]]
      : [parts[0]?.[0]];
  return letters.filter(Boolean).join("").toUpperCase() || "?";
}

/** Avatar: a round photo, or initials on the muted color when there's none (or it fails). */
export function Avatar({ name, imageUrl, size = 40, style }: AvatarProps) {
  const theme = useKkdsTheme();
  const [failed, setFailed] = React.useState(false);
  const round = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View
      role="img"
      aria-label={name}
      style={[
        styles.avatar,
        round,
        { backgroundColor: theme.colors.muted },
        style,
      ]}
    >
      {imageUrl && !failed ? (
        <Image
          source={{ uri: imageUrl }}
          style={round}
          onError={() => setFailed(true)}
          aria-hidden
        />
      ) : (
        <Text
          size={size >= 40 ? "sm" : "xs"}
          weight="semibold"
          tone="muted"
          aria-hidden
        >
          {initialsOf(name)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backdropRoot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  dialog: {
    width: "100%",
    maxWidth: 480,
    borderWidth: 1,
    padding: 24,
    gap: 12,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  select: { gap: 6 },
  selectTrigger: {
    minHeight: 44,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectList: { maxHeight: 360 },
  selectOption: {
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
