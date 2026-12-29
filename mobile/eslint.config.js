// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Each level imports only the levels below it (docs/component-library.md §4).
const levels = [
  {
    target: './src/components',
    from: ['./src/features', './src/catalog', './src/app', './src/dev'],
  },
  { target: './src/components/layout', from: [] },
  // Only layouts read the window (useBreakpoint); smaller pieces adapt by platform or props.
  { target: './src/components/blocks', from: ['./src/components/layout', './src/hooks'] },
  {
    target: './src/components/patterns',
    from: ['./src/components/layout', './src/components/blocks', './src/hooks'],
  },
  {
    target: './src/components/ui',
    from: [
      './src/components/layout',
      './src/components/blocks',
      './src/components/patterns',
      './src/hooks',
    ],
  },
  {
    target: './src/hooks',
    from: ['./src/components', './src/catalog', './src/features', './src/app', './src/dev'],
  },
  { target: './src/catalog', from: ['./src/features', './src/app'] },
  {
    target: './src/theme',
    from: [
      './src/components',
      './src/catalog',
      './src/features',
      './src/lib',
      './src/hooks',
      './src/app',
    ],
  },
].filter((zone) => zone.from.length > 0);

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'src/uniwind-types.d.ts'] },
  {
    rules: {
      'import/no-restricted-paths': ['error', { zones: levels }],
    },
  },
]);
