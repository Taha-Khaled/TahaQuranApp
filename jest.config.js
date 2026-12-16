module.exports = {
  preset: '@react-native/jest-preset',
  roots: ['<rootDir>/tests'],
  // One phone time zone for every run (local machine and CI), so clock-based tests are stable.
  globalSetup: '<rootDir>/jest.globalSetup.js',
  setupFiles: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-svg|react-native-bootsplash|react-native-mmkv|react-native-nitro-modules|@zoontek|@react-native-firebase)/)',
  ],
};
