#!/usr/bin/env node
/**
 * Generates global.css from src/theme/tokens.ts.
 *
 * The :root block is the dark fallback for anything rendered outside a
 * ThemeProvider — ThemeProvider itself injects a complete set through
 * NativeWind's vars(). It used to be hand-written, which made it a second
 * authority for values tokens.ts already owns; nothing kept the two in step.
 *
 * jiti loads the TypeScript module without a build step. It is already present
 * as a Tailwind dependency, so this adds nothing to the install.
 *
 *   pnpm gen:css
 */
const fs = require('node:fs');
const path = require('node:path');

// jiti arrives as a Tailwind dependency and is reachable because .npmrc sets
// node-linker=hoisted. It is not a declared dependency of this package, so say
// so plainly if it ever stops being there rather than throwing MODULE_NOT_FOUND.
let jiti;
try {
  jiti = require('jiti')(__filename);
} catch {
  console.error(
    'gen-global-css: cannot resolve `jiti`.\n' +
      'It is an undeclared transitive dependency (via tailwindcss) that resolves\n' +
      'only because .npmrc sets node-linker=hoisted. If that changed, add jiti to\n' +
      'devDependencies — it is already installed, so this costs nothing.'
  );
  process.exit(1);
}

const { semanticTokens } = jiti('../src/theme/tokens.ts');

const entries = Object.entries(semanticTokens.dark);
const width = Math.max(...entries.map(([name]) => name.length));
const decls = entries
  .map(([name, value]) => `    ${(name + ':').padEnd(width + 1)} ${value};`)
  .join('\n');

const output = `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  /*
   * GENERATED FILE — do not edit by hand. Run \`pnpm gen:css\` after changing
   * src/theme/tokens.ts.
   *
   * Dark is the default theme, so it lives in :root unprefixed. This block is
   * only a fallback for subtrees rendered outside <ThemeProvider>; inside one,
   * NativeWind's vars() supplies the active theme and overrides everything
   * here. Light has no :root form for that reason.
   */
  :root {
${decls}
  }
}
`;

const target = path.join(__dirname, '..', 'global.css');
fs.writeFileSync(target, output);
console.log(`global.css <- ${entries.length} tokens from src/theme/tokens.ts`);
