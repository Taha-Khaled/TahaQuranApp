module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: [
    'node_modules/',
    'android/',
    'coverage/',
    'docs/',
    'data/',
    '.specify/',
    '.claude/',
  ],
  rules: {
    // All text goes through src/ui/AppText.tsx so it never scales with the system font size
    // (FR-010, research R5).
    'no-restricted-imports': [
      'error',
      {
        paths: [
          {
            name: 'react-native',
            importNames: ['Text', 'TextInput'],
            message: 'Use AppText from src/ui/AppText.tsx (ignores system font scale).',
          },
        ],
      },
    ],
  },
  overrides: [
    {
      files: ['src/ui/AppText.tsx'],
      rules: { 'no-restricted-imports': 'off' },
    },
  ],
};
