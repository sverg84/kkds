import * as React from "react";
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type TextInput,
  type ViewStyle,
} from "react-native";
import {
  ChevronDown,
  ChevronUp,
  Heading as HeadingIcon,
  Plus,
  Trash2,
} from "lucide-react-native";
import {
  describeIngredientCount,
  describeIngredientEntryPosition,
  describeStep,
  ingredientEntryLabel,
  inferIngredientQuantityField,
  isIngredientSection,
  type IngredientEditorEntry,
  type IngredientEditorItem,
  type IngredientQuantityField,
  type IngredientSectionItem,
  type StepEditorItem,
} from "@sverg84/kkds-common";
import {
  useRepeatableList,
  type RepeatableListAddOption,
  type RepeatableRowErrors,
} from "@sverg84/kkds-common/react";
import { useKkdsTheme } from "../theme/theme";
import { useAnnounce } from "../primitives/announce";
import { Button } from "../primitives/button";
import {
  Checkbox,
  FieldError,
  Input,
  Textarea,
  fieldHint,
} from "../primitives/form";
import { type IconComponent } from "../primitives/icon";
import { Text } from "../primitives/text";

type TextInputRef = React.ComponentRef<typeof TextInput>;
type ViewRef = React.ComponentRef<typeof View>;

// ─── RepeatableFieldList ──────────────────────────────────────────────────────

export interface RepeatableFieldListRow<T> {
  index: number;
  /** One-based position for labels. */
  position: number;
  /** This row's name: "ingredient 3". */
  label: string;
  /** This row's messages, keyed by field. */
  errors: Record<string, string>;
  update: (next: T) => void;
  remove: () => void;
  /**
   * Attach to the row's first input: Add focuses it (opening the keyboard),
   * and Remove focuses the row that took the removed one's place.
   */
  fieldRef: (input: TextInputRef | null) => void;
  /** Props that mark a field invalid and read its message as the hint. */
  fieldProps: (field: string) => {
    invalid: boolean;
    accessibilityHint?: string;
  };
}

export interface RepeatableFieldAddOption<
  T,
> extends RepeatableListAddOption<T> {
  icon?: IconComponent;
}

export interface RepeatableFieldListProps<T> {
  /** Names the group, e.g. "Ingredients". */
  legend: string;
  description?: string;
  items: readonly T[];
  onItemsChange?: (items: T[]) => void;
  onAdd?: (item: T) => void;
  onRemove?: (index: number) => void;
  createItem: () => T;
  /** Several Add buttons instead of one ("Add ingredient", "Add section"). */
  addOptions?: ReadonlyArray<RepeatableFieldAddOption<T>>;
  getKey?: (item: T, index: number) => string | undefined;
  getRowErrors?: (item: T, index: number) => RepeatableRowErrors | undefined;
  renderItem: (item: T, row: RepeatableFieldListRow<T>) => React.ReactNode;
  itemNoun?: string;
  itemNounPlural?: string;
  describeItem?: (item: T) => string | undefined;
  getItemLabel?: (item: T, index: number, items: readonly T[]) => string;
  describePosition?: (item: T, index: number, items: readonly T[]) => string;
  describeCount?: (items: readonly T[]) => string;
  canRemoveItem?: (item: T, index: number, items: readonly T[]) => boolean;
  /** Adds Move up / Move down buttons (needs `onItemsChange`). */
  reorderable?: boolean;
  addLabel?: string;
  minItems?: number;
  maxItems?: number;
  /** Extra style for a row, e.g. space above section rows. */
  getRowStyle?: (item: T, index: number) => StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

/**
 * Moves focus to a control: screen reader focus on iOS and Android (a no-op
 * without one), keyboard focus on web, where react-native-web has no
 * accessibility events.
 */
function focusForAccessibility(ref: ViewRef | null | undefined) {
  if (!ref) return;
  if (Platform.OS === "web") {
    (ref as unknown as { focus?: () => void }).focus?.();
  } else {
    AccessibilityInfo.sendAccessibilityEvent(ref, "focus");
  }
}

/**
 * RepeatableFieldList
 *
 * Add / remove / move rows, the base of the ingredient and step editors.
 * Behaviour (labels, announcements, where focus goes) comes from
 * `useRepeatableList` in `@sverg84/kkds-common/react`, shared with web.
 * Rows move with buttons, not drag, so every action works with a screen
 * reader and a switch.
 */
export function RepeatableFieldList<T>({
  legend,
  description,
  items,
  onItemsChange,
  onAdd,
  onRemove,
  createItem,
  addOptions,
  getKey,
  getRowErrors,
  renderItem,
  itemNoun = "item",
  itemNounPlural,
  describeItem,
  getItemLabel,
  describePosition,
  describeCount,
  canRemoveItem,
  reorderable = false,
  addLabel,
  minItems = 0,
  maxItems,
  getRowStyle,
  style,
}: RepeatableFieldListProps<T>) {
  const list = useRepeatableList<T>({
    items,
    onItemsChange,
    onAdd,
    onRemove,
    createItem,
    getKey,
    getRowErrors,
    itemNoun,
    itemNounPlural,
    describeItem,
    getItemLabel,
    describePosition,
    describeCount,
    canRemoveItem,
    minItems,
    maxItems,
  });
  useAnnounce(list.announcement);

  const fieldRefs = React.useRef(new Map<number, TextInputRef>());
  const moveRefs = React.useRef(new Map<string, ViewRef>());
  const addRef = React.useRef<ViewRef>(null);
  const { focusRequest, focusHandled } = list;

  React.useEffect(() => {
    if (focusRequest === null) return;
    if (focusRequest.index === null) {
      focusForAccessibility(addRef.current);
    } else if (focusRequest.target === "field") {
      fieldRefs.current.get(focusRequest.index)?.focus();
    } else {
      focusForAccessibility(
        moveRefs.current.get(`${focusRequest.index}-${focusRequest.target}`),
      );
    }
    focusHandled();
  }, [focusRequest, focusHandled]);

  const addButtons: ReadonlyArray<RepeatableFieldAddOption<T> | undefined> =
    addOptions?.length ? addOptions : [undefined];

  return (
    <View style={[styles.list, style]}>
      <View aria-hidden style={styles.legend}>
        <Text size="sm" weight="medium">
          {legend}
        </Text>
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      <View role="list" aria-label={legend} style={styles.rows}>
        {/* oxlint-disable-next-line react/refs -- fieldRef runs when an input mounts, not while rendering */}
        {list.rows.map((row) => (
          <View
            key={row.key}
            role="listitem"
            style={[styles.row, getRowStyle?.(row.item, row.index)]}
          >
            <View style={styles.rowBody}>
              {renderItem(row.item, {
                index: row.index,
                position: row.position,
                label: row.label,
                errors: row.errors,
                update: row.update,
                remove: row.remove,
                fieldRef: (input) => {
                  if (input) fieldRefs.current.set(row.index, input);
                  else fieldRefs.current.delete(row.index);
                },
                fieldProps: (field) => ({
                  invalid: Boolean(row.errors[field]),
                  accessibilityHint: fieldHint(undefined, row.errors[field]),
                }),
              })}
              {Object.entries(row.errors).map(([field, message]) => (
                <FieldError key={field} message={message} />
              ))}
            </View>
            <View style={styles.rowActions}>
              {reorderable ? (
                <>
                  <Button
                    ref={(ref) => {
                      if (ref)
                        moveRefs.current.set(`${row.index}-move-up`, ref);
                    }}
                    variant="ghost"
                    size="icon"
                    icon={ChevronUp}
                    aria-label={row.moveUpLabel}
                    disabled={!row.canMoveUp}
                    onPress={row.moveUp}
                  />
                  <Button
                    ref={(ref) => {
                      if (ref)
                        moveRefs.current.set(`${row.index}-move-down`, ref);
                    }}
                    variant="ghost"
                    size="icon"
                    icon={ChevronDown}
                    aria-label={row.moveDownLabel}
                    disabled={!row.canMoveDown}
                    onPress={row.moveDown}
                  />
                </>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                icon={Trash2}
                aria-label={row.removeLabel}
                disabled={!row.canRemove}
                onPress={row.remove}
              />
            </View>
          </View>
        ))}
      </View>
      <View style={styles.addRow}>
        {addButtons.map((option, i) => (
          <Button
            key={option?.label ?? "add"}
            ref={i === 0 ? addRef : undefined}
            variant="outline"
            icon={option?.icon ?? Plus}
            disabled={!list.canAdd}
            onPress={() => list.add(option)}
          >
            {option?.label ?? addLabel ?? `Add ${itemNoun}`}
          </Button>
        ))}
      </View>
    </View>
  );
}

// ─── IngredientEditor ─────────────────────────────────────────────────────────

export interface IngredientEditorProps<
  T extends IngredientEditorEntry = IngredientEditorItem,
> {
  ingredients: readonly T[];
  onIngredientsChange: (ingredients: T[]) => void;
  /** Default: "Ingredients". */
  legend?: string;
  description?: string;
  /** Fewest ingredient rows (sections don't count). Default: 1. */
  minItems?: number;
  /** `amount` (KitchenKin) or `quantity`. Default: inferred from the rows. */
  quantityField?: IngredientQuantityField;
  /** Adds "Add section" for headings like "For the sauce". */
  sections?: IngredientSectionItem extends T ? boolean : false;
  /** Adds a Note field to each ingredient. */
  withNote?: boolean;
  /** Adds an "Optional" checkbox to each ingredient. */
  withOptional?: boolean;
  /** Adds Move up / Move down buttons. */
  reorderable?: boolean;
  getKey?: (item: T, index: number) => string | undefined;
  getRowErrors?: (item: T, index: number) => RepeatableRowErrors | undefined;
  style?: StyleProp<ViewStyle>;
}

/**
 * IngredientEditor
 *
 * Amount / unit / name rows (name on its own line, for phone widths), with
 * optional sections, notes, an Optional checkbox, and reordering. The same
 * row model as web: convert stored ingredients with
 * `toIngredientEditorEntries` and back with `fromIngredientEditorEntries`.
 */
export function IngredientEditor<
  T extends IngredientEditorEntry = IngredientEditorItem,
>({
  ingredients,
  onIngredientsChange,
  legend = "Ingredients",
  description,
  minItems = 1,
  quantityField,
  sections = false,
  withNote = false,
  withOptional = false,
  reorderable = false,
  getKey = (item) => item.id,
  getRowErrors,
  style,
}: IngredientEditorProps<T>) {
  const listField = quantityField ?? inferIngredientQuantityField(ingredients);
  const otherField: IngredientQuantityField =
    listField === "amount" ? "quantity" : "amount";
  const ingredientCount = ingredients.filter(
    (item) => !isIngredientSection(item),
  ).length;
  const createIngredient = () =>
    ({ name: "", [listField]: "", unit: "" }) as unknown as T;
  const addOptions: RepeatableFieldAddOption<T>[] | undefined = sections
    ? [
        { label: "Add ingredient", createItem: createIngredient },
        {
          label: "Add section",
          createItem: () => ({ kind: "section", title: "" }) as T,
          icon: HeadingIcon,
        },
      ]
    : undefined;

  return (
    <RepeatableFieldList<T>
      legend={legend}
      description={description}
      items={ingredients}
      onItemsChange={onIngredientsChange}
      createItem={createIngredient}
      addOptions={addOptions}
      getKey={getKey}
      getRowErrors={getRowErrors}
      itemNoun="ingredient"
      describeItem={(item) =>
        isIngredientSection(item) ? item.title : item.name
      }
      getItemLabel={ingredientEntryLabel}
      describePosition={describeIngredientEntryPosition}
      describeCount={describeIngredientCount}
      canRemoveItem={(item) =>
        isIngredientSection(item) || ingredientCount > minItems
      }
      reorderable={reorderable}
      minItems={minItems}
      getRowStyle={(item, index) =>
        isIngredientSection(item) && index > 0 ? styles.sectionGap : undefined
      }
      style={style}
      renderItem={(item, row) => {
        if (isIngredientSection(item)) {
          return (
            <Input
              ref={row.fieldRef}
              aria-label={`Title, ${row.label}`}
              placeholder="For the sauce"
              {...row.fieldProps("title")}
              value={item.title}
              onChangeText={(title) => row.update({ ...item, title } as T)}
              style={styles.sectionInput}
            />
          );
        }
        const value = item[listField] ?? item[otherField] ?? "";
        const quantityKey = row.errors[listField] ? listField : otherField;
        return (
          <View style={styles.ingredient}>
            <View style={styles.amountRow}>
              <Input
                ref={row.fieldRef}
                aria-label={`Amount, ${row.label}`}
                placeholder="Amount"
                keyboardType="numbers-and-punctuation"
                {...row.fieldProps(quantityKey)}
                value={value}
                onChangeText={(text) => {
                  const { [otherField]: _legacy, ...rest } = item;
                  row.update({ ...rest, [listField]: text } as unknown as T);
                }}
                style={styles.amount}
              />
              <Input
                aria-label={`Unit, ${row.label}`}
                placeholder="Unit"
                autoCapitalize="none"
                {...row.fieldProps("unit")}
                value={item.unit ?? ""}
                onChangeText={(unit) => row.update({ ...item, unit } as T)}
                style={styles.unit}
              />
            </View>
            <Input
              aria-label={`Name, ${row.label}`}
              placeholder="Ingredient"
              {...row.fieldProps("name")}
              value={item.name}
              onChangeText={(name) => row.update({ ...item, name } as T)}
            />
            {withNote ? (
              <Input
                aria-label={`Note, ${row.label}`}
                placeholder="Note, e.g. chopped"
                {...row.fieldProps("note")}
                value={item.note ?? ""}
                onChangeText={(note) => row.update({ ...item, note } as T)}
              />
            ) : null}
            {withOptional ? (
              <Checkbox
                aria-label={`Optional, ${row.label}`}
                label="Optional"
                checked={item.optional ?? false}
                onCheckedChange={(optional) =>
                  row.update({ ...item, optional } as T)
                }
              />
            ) : null}
          </View>
        );
      }}
    />
  );
}

// ─── StepEditor ───────────────────────────────────────────────────────────────

export interface StepEditorProps {
  steps: readonly StepEditorItem[];
  onStepsChange: (steps: StepEditorItem[]) => void;
  /** Default: "Instructions". */
  legend?: string;
  description?: string;
  minItems?: number;
  reorderable?: boolean;
  getKey?: (item: StepEditorItem, index: number) => string | undefined;
  getRowErrors?: (
    item: StepEditorItem,
    index: number,
  ) => RepeatableRowErrors | undefined;
  style?: StyleProp<ViewStyle>;
}

/** StepEditor: numbered instruction rows ("Step 3"), optionally reorderable. */
export function StepEditor({
  steps,
  onStepsChange,
  legend = "Instructions",
  description,
  minItems = 1,
  reorderable = false,
  getKey = (item) => item.id,
  getRowErrors,
  style,
}: StepEditorProps) {
  const theme = useKkdsTheme();
  return (
    <RepeatableFieldList
      legend={legend}
      description={description}
      items={steps}
      onItemsChange={onStepsChange}
      createItem={() => ({ instruction: "" })}
      getKey={getKey}
      getRowErrors={getRowErrors}
      itemNoun="step"
      describeItem={describeStep}
      minItems={minItems}
      reorderable={reorderable}
      style={style}
      renderItem={(item, row) => (
        <View style={styles.step}>
          <View
            aria-hidden
            style={[
              styles.stepNumber,
              { backgroundColor: theme.colors.secondary, borderRadius: 14 },
            ]}
          >
            <Text size="xs" weight="semibold" color="secondaryForeground">
              {row.position}
            </Text>
          </View>
          <Textarea
            ref={row.fieldRef}
            aria-label={`Step ${row.position}`}
            {...row.fieldProps("instruction")}
            value={item.instruction}
            onChangeText={(instruction) => row.update({ ...item, instruction })}
            style={styles.flex}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: 12 },
  legend: { gap: 2 },
  rows: { gap: 12 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 4 },
  rowBody: { flex: 1, gap: 4 },
  rowActions: { flexDirection: "row" },
  addRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sectionGap: { marginTop: 12 },
  sectionInput: { fontWeight: "600" },
  ingredient: { gap: 8 },
  amountRow: { flexDirection: "row", gap: 8 },
  amount: { width: 96 },
  unit: { flex: 1 },
  step: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  stepNumber: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
});
