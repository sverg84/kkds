/** Component tests on React Native's own renderer (not react-native-web). */
module.exports = {
  preset: "@react-native/jest-preset",
  setupFilesAfterEnv: ["<rootDir>/test/setup.ts"],
  testMatch: ["<rootDir>/test/**/*.test.{ts,tsx}"],
  // pnpm keeps packages under node_modules/.pnpm/<name>@<version>/; React
  // Native and its ecosystem ship untranspiled Flow/ESM and must go through Babel.
  transformIgnorePatterns: [
    "node_modules/(?!(?:\\.pnpm/)?((jest-)?react-native|@react-native(-community)?|lucide-react-native|react-native-svg))",
  ],
  // Use the TypeScript source of the workspace dependency, like the app's Metro would use its dist.
  moduleNameMapper: {
    // kkds-common's source would otherwise load its own (dev) React: one copy only.
    "^react$": "<rootDir>/node_modules/react",
    "^react/(.*)$": "<rootDir>/node_modules/react/$1",
    "^@sverg84/kkds-common$": "<rootDir>/../../lib/kkds-common/src/index.ts",
    "^@sverg84/kkds-common/react$":
      "<rootDir>/../../lib/kkds-common/src/react/index.ts",
  },
};
