import * as React from "react";
import { AccessibilityInfo } from "react-native";
import type { Announcement } from "@sverg84/kkds-common/react";

/** Reads a message aloud with the platform screen reader (no-op when none is running). */
export function announce(message: string): void {
  if (message) AccessibilityInfo.announceForAccessibility(message);
}

/**
 * Announces a hook's `Announcement` (from `@sverg84/kkds-common/react`)
 * each time it changes, repeats included.
 */
export function useAnnounce(announcement: Announcement): void {
  React.useEffect(() => {
    if (announcement.id > 0) announce(announcement.text);
  }, [announcement.id, announcement.text]);
}
