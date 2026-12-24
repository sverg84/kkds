"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { XIcon } from "lucide-react";

import { cn } from "#lib/utils";

/**
 * Toast — brief, non-blocking notifications ("Recipe saved").
 *
 * Wrap the app once in `ToastProvider`; call `useToast().add({ title,
 * description })` anywhere inside it, or create a manager with
 * `createToastManager()` and pass it as `toastManager` to queue toasts from
 * outside React.
 *
 * **Accessibility (from Base UI, preserved here):**
 * - Toasts are announced through a live region: politely by default, or
 *   assertively with `priority: "high"` (use for errors).
 * - Timers pause while the viewport is hovered or focused, so toasts never
 *   vanish while someone is reading them. F6 moves focus into the viewport.
 * - Every toast has a labelled close button.
 *
 * Do not put the only path to an action in a toast; it disappears. Reduced
 * motion disables the slide animation.
 *
 * Base UI (up to at least 1.10) hides parts of a toast from assistive tech
 * while focus is outside the viewport: the whole of a `priority: "high"`
 * toast, which it announces through a separate `role="alert"` instead, and
 * the close button of any collapsed toast. It leaves them in the Tab order, so
 * a keyboard user could land on something a screen reader can't see. The
 * parts below take themselves out of the Tab order while hidden; F6 (or
 * tabbing into a visible toast) brings focus in and unhides them.
 */
function ToastProvider({ children, ...props }: ToastPrimitive.Provider.Props) {
  return (
    <ToastPrimitive.Provider {...props}>
      {children}
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toast-viewport"
          className="fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] flex-col-reverse gap-2 outline-none sm:w-90"
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  );
}

/** True while Base UI hides the enclosing toast root from assistive tech. */
const ToastHiddenContext = React.createContext(false);

function isAriaHidden(value: unknown) {
  return value === true || value === "true";
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();
  return toasts.map((toast) => (
    <ToastPrimitive.Root
      key={toast.id}
      toast={toast}
      data-slot="toast"
      data-type={toast.type}
      className={cn(
        "relative rounded-lg border bg-popover text-popover-foreground shadow-md [border-color:var(--badge-outline)]",
        "data-[type=error]:border-destructive-text/60",
        "transition-[opacity,translate] duration-200 motion-reduce:transition-none",
        "data-starting-style:translate-y-2 data-starting-style:opacity-0 data-ending-style:opacity-0 data-limited:hidden",
      )}
      render={(props) => {
        const hidden = isAriaHidden(props["aria-hidden"]);
        return (
          <ToastHiddenContext.Provider value={hidden}>
            <div {...props} tabIndex={hidden ? -1 : props.tabIndex} />
          </ToastHiddenContext.Provider>
        );
      }}
    >
      <ToastPrimitive.Content className="flex items-start gap-3 p-4 pr-10">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ToastPrimitive.Title
            data-slot="toast-title"
            className="text-sm font-medium in-data-[type=error]:text-destructive-text"
          />
          <ToastPrimitive.Description
            data-slot="toast-description"
            className="text-sm text-muted-foreground"
          />
          <ToastAction />
        </div>
        <ToastClose />
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ));
}

function ToastAction() {
  const rootHidden = React.useContext(ToastHiddenContext);
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      className="mt-1 w-fit text-sm font-medium text-primary-text underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
      render={(props) => (
        <button {...props} tabIndex={rootHidden ? -1 : props.tabIndex} />
      )}
    />
  );
}

function ToastClose() {
  const rootHidden = React.useContext(ToastHiddenContext);
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Dismiss notification"
      className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      render={(props) => (
        <button
          {...props}
          tabIndex={
            rootHidden || isAriaHidden(props["aria-hidden"])
              ? -1
              : props.tabIndex
          }
        />
      )}
    >
      <XIcon aria-hidden="true" className="size-4" />
    </ToastPrimitive.Close>
  );
}

/** Add, update, and close toasts from inside a `ToastProvider`. */
const useToast = ToastPrimitive.useToastManager;

/** A toast manager usable outside React; pass it to `ToastProvider`. */
const createToastManager = ToastPrimitive.createToastManager;

export { ToastProvider, useToast, createToastManager };
