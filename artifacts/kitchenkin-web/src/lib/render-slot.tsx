import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";

/**
 * A `render` prop: an element to render instead of the default tag, or a
 * function that receives the merged props (and state) and returns one. Same
 * shape as Base UI's `useRender` `render` prop.
 */
export type RenderSlotProp<State = Record<string, unknown>> =
  | React.ReactElement
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches Base UI's RenderProp, whose props type varies by tag
  | ((props: any, state: State) => React.ReactElement);

/**
 * Hook-free stand-in for Base UI's `useRender`, for components that must stay
 * renderable in React Server Components.
 *
 * Base UI's `useRender` merges refs with `useRef`, which lives in a
 * `"use client"` module, so any component that calls it fails in a Server
 * Component. This helper merges props the same way (`mergeProps`: classes
 * joined, handlers chained, the `render` element's own props win) without
 * hooks. The one difference: when both the component and the `render` element
 * carry a `ref`, the component's ref wins — refs only exist on the client,
 * and none of the components that use this forward one by default.
 */
export function renderSlot<State extends Record<string, unknown>>(
  defaultTag: keyof React.JSX.IntrinsicElements,
  render: RenderSlotProp<State> | undefined,
  props: Record<string, unknown>,
  state: State = {} as State,
): React.ReactElement {
  // Like useRender: state becomes data-* attributes (true → "", falsy → omitted),
  // and explicit props override them.
  const stateAttributes: Record<string, string> = {};
  for (const [key, value] of Object.entries(state)) {
    if (value === true) stateAttributes[`data-${key.toLowerCase()}`] = "";
    else if (value) stateAttributes[`data-${key.toLowerCase()}`] = String(value);
  }
  props = { ...stateAttributes, ...props };

  if (typeof render === "function") {
    return render(props, state);
  }
  if (React.isValidElement<Record<string, unknown>>(render)) {
    const merged = mergeProps(props as never, render.props as never) as Record<
      string,
      unknown
    >;
    return React.cloneElement(render, merged);
  }
  return React.createElement(defaultTag, props);
}
