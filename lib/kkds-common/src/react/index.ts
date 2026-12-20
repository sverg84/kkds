/**
 * @sverg84/kkds-common/react — hooks shared by kkds-web and kkds-mobile.
 *
 * Behaviour only: no markup, no DOM, no React Native. Each platform package
 * renders these with its own primitives. React is an optional peer
 * dependency of kkds-common, needed only for this entry.
 */
export { useControllableState } from "./use-controllable-state";
export { useAnnouncement, type Announcement } from "./use-announcement";
export {
  useTagSelection,
  type TagSelection,
  type UseTagSelectionOptions,
} from "./use-tag-selection";
export {
  useServingsStepper,
  formatServings,
  clampServings,
  type ServingsStepperState,
  type UseServingsStepperOptions,
} from "./use-servings-stepper";
export {
  useRepeatableList,
  type RepeatableList,
  type RepeatableListRow,
  type RepeatableListAddOption,
  type RepeatableListFocusRequest,
  type RepeatableRowErrors,
  type UseRepeatableListOptions,
} from "./use-repeatable-list";
