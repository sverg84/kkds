// Jest only: tsup builds the published package. Matches the transform Metro
// applies in an Expo app.
module.exports = {
  presets: ["module:@react-native/babel-preset"],
};
