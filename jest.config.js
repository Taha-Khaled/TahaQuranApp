module.exports = {
  preset: '@react-native/jest-preset',
  roots: ['<rootDir>/tests'],
  setupFiles: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-screens|react-native-safe-area-context|react-native-svg|react-native-bootsplash|react-native-mmkv|react-native-nitro-modules|@zoontek|@react-native-firebase)/)',
  ],
};
