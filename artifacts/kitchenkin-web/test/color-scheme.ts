/**
 * Controllable `prefers-color-scheme` for jsdom, which has no `matchMedia`.
 * Installed for every test by setup.ts; other queries never match.
 */
const DARK_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<(event: MediaQueryListEvent) => void>();
let prefersDark = false;

function mediaQueryList(query: string): MediaQueryList {
  const isDarkQuery = query === DARK_QUERY;
  return {
    get matches() {
      return isDarkQuery && prefersDark;
    },
    media: query,
    onchange: null,
    addEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => {
      if (isDarkQuery) listeners.add(listener);
    },
    removeEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => {
      listeners.delete(listener);
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  } as unknown as MediaQueryList;
}

export function installMatchMedia() {
  window.matchMedia = mediaQueryList;
}

/** Flips the OS colour scheme and notifies `change` listeners. */
export function setPrefersDark(value: boolean) {
  prefersDark = value;
  const event = { matches: value, media: DARK_QUERY } as MediaQueryListEvent;
  for (const listener of [...listeners]) listener(event);
}
