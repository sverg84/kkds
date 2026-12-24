import { Alert, AlertDescription, AlertTitle } from "@sverg84/kkds-web";
import { CircleAlert, Info } from "lucide-react";
import { DocBlock, Stack } from "../parts";

export function AlertDemo() {
  return (
    <div className="space-y-6">
      <DocBlock
        purpose="Inline message for notices, banners, and form-level errors."
        whenToUse={[
          "Page banners (e.g. demo mode)",
          "A form submission error summary",
          "Status after an action that stays on screen",
        ]}
        whenNotToUse={[
          "Brief confirmations that can disappear — use Toast",
          "Field-level validation — use FieldError",
        ]}
        composition="Icon (optional) + AlertTitle + AlertDescription. destructive for errors."
        accessibility="live='off' (default) for messages present on load; live='polite' (role=status) for messages that appear after an action; live='assertive' (role=alert) only for errors needing immediate attention. Always pair the destructive colour with an icon or title."
        example={`<Alert variant="destructive" live="assertive">
  <CircleAlert />
  <AlertTitle>Couldn't save recipe</AlertTitle>
  <AlertDescription>Check your connection and try again.</AlertDescription>
</Alert>`}
      />
      <div className="rounded-xl border bg-card p-6 space-y-6">
        <Stack label="Default">
          <Alert>
            <Info />
            <AlertTitle>You're viewing a demo</AlertTitle>
            <AlertDescription>Changes are reset every night.</AlertDescription>
          </Alert>
        </Stack>
        <Stack label="Destructive">
          <Alert variant="destructive">
            <CircleAlert />
            <AlertTitle>Couldn't save recipe</AlertTitle>
            <AlertDescription>
              Check your connection and try again.
            </AlertDescription>
          </Alert>
        </Stack>
      </div>
    </div>
  );
}
