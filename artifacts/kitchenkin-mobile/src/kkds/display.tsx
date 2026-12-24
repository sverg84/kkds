import * as React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import {
  ChefHat,
  Flame,
  Leaf,
  Timer,
  TriangleAlert,
  Users,
} from "lucide-react-native";
import {
  allergenLabel,
  categoryLabel,
  dietaryLabel,
  formatDuration,
} from "@sverg84/kkds-common";
import { useKkdsTheme } from "../theme/theme";
import { Icon } from "../primitives/icon";
import { Badge, Skeleton } from "../primitives/surfaces";
import { Avatar } from "../primitives/overlays";
import { Heading, Text, type HeadingLevel } from "../primitives/text";

// ─── RecipeImage ──────────────────────────────────────────────────────────────

export interface RecipeImageRenderProps {
  /** Image URL. */
  uri: string;
  /** Alt text: "" for decorative photos. */
  alt: string;
  priority: boolean;
  style: StyleProp<ImageStyle>;
  onError: () => void;
}

export interface RecipeImageProps {
  src?: string | null;
  /** Describe the dish, or `""` when a visible title already names it (cards). */
  alt: string;
  /** Width ÷ height. Default: 16 / 9. */
  aspectRatio?: number;
  /** Load first (above the fold). Passed to `renderImage`. */
  priority?: boolean;
  /** Text on the placeholder when there's no photo. Default: "No photo yet". */
  placeholderLabel?: string;
  /** Corner radius. Default: the `lg` radius. */
  radius?: number;
  style?: StyleProp<ViewStyle>;
  /**
   * Renders the photo, e.g. with `expo-image`:
   * `renderImage={(p) => <ExpoImage source={p.uri} style={p.style} accessibilityLabel={p.alt} onError={p.onError} />}`.
   * Default: React Native's `Image`.
   */
  renderImage?: (props: RecipeImageRenderProps) => React.ReactNode;
}

/**
 * RecipeImage
 *
 * A recipe photo in a fixed aspect ratio, with a warm placeholder (chef's
 * hat and label) when there's no photo or it fails to load.
 */
export function RecipeImage({
  src,
  alt,
  aspectRatio = 16 / 9,
  priority = false,
  placeholderLabel = "No photo yet",
  radius,
  style,
  renderImage,
}: RecipeImageProps) {
  const theme = useKkdsTheme();
  const [failed, setFailed] = React.useState(false);
  // oxlint-disable-next-line react/set-state-in-effect -- a new photo gets a new try
  React.useEffect(() => setFailed(false), [src]);
  const borderRadius = radius ?? theme.tokens.radius.lg;
  const showImage = Boolean(src) && !failed;
  const decorative = alt === "";

  return (
    <View
      style={[
        styles.image,
        { aspectRatio, borderRadius, backgroundColor: theme.colors.muted },
        style,
      ]}
    >
      {showImage ? (
        renderImage ? (
          renderImage({
            uri: src!,
            alt,
            priority,
            style: StyleSheet.absoluteFill,
            onError: () => setFailed(true),
          })
        ) : (
          <Image
            source={{ uri: src! }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setFailed(true)}
            aria-label={decorative ? undefined : alt}
            aria-hidden={decorative || undefined}
            accessibilityIgnoresInvertColors
          />
        )
      ) : (
        <View
          style={styles.placeholder}
          accessible={!decorative}
          role={decorative ? undefined : "img"}
          aria-label={decorative ? undefined : alt || placeholderLabel}
          aria-hidden={decorative || undefined}
        >
          <Icon icon={ChefHat} size={28} color="mutedForeground" />
          <Text size="xs" tone="muted" aria-hidden>
            {placeholderLabel}
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── RecipeMetadata ───────────────────────────────────────────────────────────

export interface RecipeMetadataProps {
  /** Preformatted prep time ("15 min"). Prefer `prepMinutes`. */
  prepTime?: string | null;
  cookTime?: string | null;
  /** Minutes, formatted for you ("1 hr 15 min"). 0 hides the item. */
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  servings?: string | number | null;
  /** E.g. "24 cookies". */
  yieldLabel?: string | null;
  style?: StyleProp<ViewStyle>;
}

function duration(
  minutes: number | null | undefined,
  text: string | null | undefined,
) {
  if (minutes == null) return text?.trim() || null;
  return minutes > 0 ? formatDuration(minutes) : null;
}

/**
 * RecipeMetadata
 *
 * Prep time, cook time, servings and yield in a wrapping row. Each item is
 * one element for screen readers: "Prep: 15 min".
 */
export function RecipeMetadata({
  prepTime,
  cookTime,
  prepMinutes,
  cookMinutes,
  servings,
  yieldLabel,
  style,
}: RecipeMetadataProps) {
  const prep = duration(prepMinutes, prepTime);
  const cook = duration(cookMinutes, cookTime);
  const yieldText = yieldLabel?.trim();
  const hasServings = servings != null && servings !== "";
  if (!prep && !cook && !hasServings && !yieldText) return null;

  const items: {
    key: string;
    icon: typeof Timer;
    text: string;
    label: string;
  }[] = [];
  if (prep)
    items.push({
      key: "prep",
      icon: Timer,
      text: `Prep: ${prep}`,
      label: `Prep: ${prep}`,
    });
  if (cook)
    items.push({
      key: "cook",
      icon: Flame,
      text: `Cook: ${cook}`,
      label: `Cook: ${cook}`,
    });
  if (hasServings) {
    items.push({
      key: "servings",
      icon: Users,
      text: String(servings),
      label: `Servings: ${servings}`,
    });
  }
  if (yieldText)
    items.push({
      key: "yield",
      icon: ChefHat,
      text: yieldText,
      label: `Makes ${yieldText}`,
    });

  return (
    <View style={[styles.metadata, style]}>
      {items.map((item) => (
        <View
          key={item.key}
          style={styles.metadataItem}
          accessible
          aria-label={item.label}
        >
          <Icon icon={item.icon} color="mutedForeground" />
          <Text size="sm" tone="muted">
            {item.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ─── RecipeAuthor ─────────────────────────────────────────────────────────────

export interface RecipeAuthorProps {
  name: string | null | undefined;
  /** Shown when `name` is empty. Default: "Unknown cook". */
  fallbackName?: string;
  avatarUrl?: string | null;
  /** Second line, e.g. "12 recipes". */
  subtitle?: string | null;
  size?: "default" | "sm";
  /** Makes the row a link to the author. */
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/** RecipeAuthor: avatar, name and optional subtitle; a link with `onPress`. */
export function RecipeAuthor({
  name,
  fallbackName = "Unknown cook",
  avatarUrl,
  subtitle,
  size = "default",
  onPress,
  style,
}: RecipeAuthorProps) {
  const display = name?.trim() || fallbackName;
  const small = size === "sm";
  const content = (
    <>
      <Avatar name={display} imageUrl={avatarUrl} size={small ? 28 : 40} />
      <View style={styles.authorText}>
        <Text
          size={small ? "xs" : "sm"}
          weight="medium"
          tone={onPress ? "primary" : "default"}
        >
          {display}
        </Text>
        {subtitle ? (
          <Text size="xs" tone="muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
    </>
  );
  if (onPress) {
    return (
      <Pressable role="link" onPress={onPress} style={[styles.author, style]}>
        {content}
      </Pressable>
    );
  }
  return <View style={[styles.author, style]}>{content}</View>;
}

// ─── Badges ───────────────────────────────────────────────────────────────────

export interface CategoryBadgeProps {
  /** Category or tag key ("weeknight") or label. */
  label: string;
  style?: StyleProp<ViewStyle>;
}

/** CategoryBadge: a warm secondary chip for categories and tags. */
export function CategoryBadge({ label, style }: CategoryBadgeProps) {
  return (
    <Badge variant="secondary" style={style}>
      {categoryLabel(label)}
    </Badge>
  );
}

export interface AllergenBadgeProps {
  /** Allergen key ("tree_nuts") or label. */
  tag?: string;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** AllergenBadge: an outline chip with a warning icon. */
export function AllergenBadge({ tag, label, style }: AllergenBadgeProps) {
  return (
    <Badge
      variant="outline"
      icon={TriangleAlert}
      iconColor="destructiveText"
      style={style}
    >
      {allergenLabel(tag ?? label ?? "")}
    </Badge>
  );
}

export interface DietaryBadgeProps {
  tag: string;
  style?: StyleProp<ViewStyle>;
}

/** DietaryBadge: an outline chip with a leaf icon ("Vegan", "Gluten-free"). */
export function DietaryBadge({ tag, style }: DietaryBadgeProps) {
  return (
    <Badge
      variant="outline"
      icon={Leaf}
      iconColor="mutedForeground"
      style={style}
    >
      {dietaryLabel(tag)}
    </Badge>
  );
}

export interface AllergenListProps {
  allergens: readonly string[];
  /** Default: "Contains". */
  title?: string;
  /** `section`: heading above the badges. `inline`: "Contains:" before them. */
  variant?: "section" | "inline";
  headingLevel?: HeadingLevel;
  /** Shown when the list is empty. Default: nothing is rendered. */
  emptyText?: string;
  style?: StyleProp<ViewStyle>;
}

/** AllergenList: allergen badges under a heading, read as one list. */
export function AllergenList({
  allergens,
  title = "Contains",
  variant = "section",
  headingLevel = 3,
  emptyText,
  style,
}: AllergenListProps) {
  if (allergens.length === 0 && !emptyText) return null;
  const badges =
    allergens.length === 0 ? (
      <Text size="sm" tone="muted">
        {emptyText}
      </Text>
    ) : (
      // One element for screen readers: "Contains: Tree nuts, Dairy".
      <View
        role="list"
        accessible
        aria-label={`${title}: ${allergens.map((a) => allergenLabel(a)).join(", ")}`}
        style={styles.wrap}
      >
        {allergens.map((allergen) => (
          <View key={allergen} role="listitem">
            <AllergenBadge tag={allergen} />
          </View>
        ))}
      </View>
    );
  if (variant === "inline") {
    return (
      <View style={[styles.inline, style]}>
        <Text size="sm" weight="medium" aria-hidden>
          {title}:
        </Text>
        {badges}
      </View>
    );
  }
  return (
    <View style={[styles.section, style]}>
      <Heading level={headingLevel} size="sm">
        {title}
      </Heading>
      {badges}
    </View>
  );
}

// ─── RecipeCard ───────────────────────────────────────────────────────────────

export interface RecipeCardProps {
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  tags?: readonly string[];
  allergens?: readonly string[];
  prepTime?: string | null;
  cookTime?: string | null;
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  /** Default: 3. */
  headingLevel?: HeadingLevel;
  /** Opens the recipe. The card becomes one link, named by its content. */
  onPress?: () => void;
  /**
   * A control on the photo's corner, e.g. `FavoriteButton`. It sits beside
   * the link, not inside it, so it stays its own target.
   */
  action?: React.ReactNode;
  renderImage?: RecipeImageProps["renderImage"];
  style?: StyleProp<ViewStyle>;
}

/**
 * RecipeCard
 *
 * The primary recipe unit: photo, title, tags, allergens, times and
 * description. With `onPress` the card is a link; `action` floats over the
 * photo outside it.
 */
export function RecipeCard({
  title,
  description,
  imageUrl,
  tags = [],
  allergens = [],
  prepTime,
  cookTime,
  prepMinutes,
  cookMinutes,
  headingLevel = 3,
  onPress,
  action,
  renderImage,
  style,
}: RecipeCardProps) {
  const theme = useKkdsTheme();
  const body = (
    <>
      <RecipeImage src={imageUrl} alt="" radius={0} renderImage={renderImage} />
      <View style={styles.cardBody}>
        <Heading level={headingLevel} size="lg">
          {title}
        </Heading>
        {tags.length > 0 ? (
          <View style={styles.wrap} aria-label="Tags" role="list">
            {tags.map((tag) => (
              <View key={tag} role="listitem">
                <CategoryBadge label={tag} />
              </View>
            ))}
          </View>
        ) : null}
        {allergens.length > 0 ? (
          <AllergenList allergens={allergens} variant="inline" />
        ) : null}
        <RecipeMetadata
          prepTime={prepTime}
          cookTime={cookTime}
          prepMinutes={prepMinutes}
          cookMinutes={cookMinutes}
        />
        {description ? (
          <Text size="sm" tone="muted" numberOfLines={2}>
            {description}
          </Text>
        ) : null}
      </View>
    </>
  );
  const frame = {
    backgroundColor: theme.colors.card,
    borderColor: theme.colors.border,
    borderRadius: theme.tokens.radius.xl,
  };

  return (
    <View style={[styles.card, frame, style]}>
      {onPress ? (
        <Pressable
          role="link"
          onPress={onPress}
          style={({ pressed }) => [
            styles.cardInner,
            pressed && { opacity: 0.85 },
          ]}
        >
          {body}
        </Pressable>
      ) : (
        <View style={styles.cardInner}>{body}</View>
      )}
      {action ? <View style={styles.cardAction}>{action}</View> : null}
    </View>
  );
}

/** RecipeCardSkeleton: a loading placeholder with RecipeCard's proportions. */
export function RecipeCardSkeleton({
  style,
}: {
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useKkdsTheme();
  return (
    <View
      aria-hidden
      style={[
        styles.card,
        {
          borderColor: theme.colors.border,
          borderRadius: theme.tokens.radius.xl,
          backgroundColor: theme.colors.card,
        },
        style,
      ]}
    >
      <Skeleton
        radius={0}
        width="100%"
        height={null}
        style={{ aspectRatio: 16 / 9 }}
      />
      <View style={styles.cardBody}>
        <Skeleton width="70%" height={24} />
        <View style={styles.wrap}>
          <Skeleton width={64} height={20} />
          <Skeleton width={80} height={20} />
        </View>
        <Skeleton width="50%" height={16} />
        <Skeleton width="90%" height={16} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: "100%", overflow: "hidden" },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  metadata: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 16,
    rowGap: 4,
  },
  metadataItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  author: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
  },
  authorText: { flexShrink: 1 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  inline: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  section: { gap: 8 },
  card: { borderWidth: 1, overflow: "hidden" },
  cardInner: { gap: 0 },
  cardBody: { padding: 16, gap: 10 },
  cardAction: { position: "absolute", top: 8, right: 8 },
});
