"use client";

import { Button, ToastProvider, useToast } from "@sverg84/kkds-web";
import { DocBlock, Row } from "../parts";

function ToastButtons() {
  const toast = useToast();
  return (
    <Row label="Trigger">
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Recipe saved",
            description: "Pasta Carbonara is in your recipes.",
          })
        }
      >
        Show toast
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Removed from favorites",
            actionProps: {
              children: "Undo",
              onClick: () => toast.add({ title: "Restored to favorites" }),
            },
          })
        }
      >
        Toast with action
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Upload failed",
            description: "The photo is larger than 10 MB.",
            type: "error",
            priority: "high",
          })
        }
      >
        Error toast
      </Button>
    </Row>
  );
}

export function ToastDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Brief, non-blocking notifications after an action."
        whenToUse={[
          "Confirming a completed action (saved, deleted)",
          "Offering a short-lived Undo",
        ]}
        whenNotToUse={[
          "Errors the user must fix — use Alert or FieldError",
          "The only path to an action — toasts disappear",
        ]}
        composition="Wrap the app once in ToastProvider. Call useToast().add({ title, description, actionProps, type, priority }) anywhere inside, or createToastManager() to queue from outside React."
        accessibility="Announced politely, or assertively with priority 'high' (errors). Timers pause while hovered or focused; F6 moves focus to the toasts; every toast has a labelled Dismiss button. Reduced motion removes the slide."
        example={`const toast = useToast();
toast.add({ title: "Recipe saved" });
toast.add({ title: "Upload failed", type: "error", priority: "high" });`}
      />
      <div className="rounded-xl border bg-card p-6">
        <ToastProvider>
          <ToastButtons />
        </ToastProvider>
      </div>
    </div>
  );
}
