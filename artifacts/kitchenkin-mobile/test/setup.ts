import { AccessibilityInfo } from "react-native";

// Icons draw with react-native-svg, whose native views don't exist under
// Jest. Every lucide icon renders as an empty, hidden view instead.
jest.mock("lucide-react-native", () => {
  const React = require("react");
  const { View } = require("react-native");
  return new Proxy(
    {},
    {
      get: (_target, name: string) => {
        if (name === "__esModule") return true;
        const Icon = (props: Record<string, unknown>) =>
          React.createElement(View, {
            testID: `icon-${name}`,
            "aria-hidden": props["aria-hidden"],
          });
        Icon.displayName = name;
        return Icon;
      },
    },
  );
});

// Screen reader announcements are recorded, not spoken.
beforeEach(() => {
  jest.clearAllMocks();
  jest
    .spyOn(AccessibilityInfo, "announceForAccessibility")
    .mockImplementation(() => undefined);
  jest
    .spyOn(AccessibilityInfo, "sendAccessibilityEvent")
    .mockImplementation(() => undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});
