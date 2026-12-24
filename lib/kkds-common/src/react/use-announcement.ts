import { useCallback, useState } from "react";

/** A message for screen readers. `id` changes on every call, so repeats are announced too. */
export interface Announcement {
  text: string;
  id: number;
}

/**
 * Holds the latest screen-reader announcement. Web renders `text` in a
 * polite live region; native passes it to
 * `AccessibilityInfo.announceForAccessibility` whenever `id` changes.
 */
export function useAnnouncement(): [Announcement, (text: string) => void] {
  const [announcement, setAnnouncement] = useState<Announcement>({
    text: "",
    id: 0,
  });
  const announce = useCallback(
    (text: string) =>
      setAnnouncement((previous) => ({ text, id: previous.id + 1 })),
    [],
  );
  return [announcement, announce];
}
