// Copies what the Vite build does not handle: vendored tokens, fonts and the
// style entry point. Paths inside the CSS are relative, so the dist layout has
// to mirror the src layout:
//
//   dist/styles/index.css  ->  @import '../tokens/colors_and_type.css'
//   dist/tokens/*.css      ->  url('./fonts/…')
import { cp, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const TARGETS = [
  ['src/tokens/colors_and_type.css', 'dist/tokens/colors_and_type.css'],
  ['src/tokens/density.css', 'dist/tokens/density.css'],
  ['src/tokens/components.css', 'dist/tokens/components.css'],
  ['src/tokens/fonts.css', 'dist/tokens/fonts.css'],
  ['src/tokens/fonts', 'dist/tokens/fonts'],
  ['src/styles/index.css', 'dist/styles/index.css'],
];

for (const [from, to] of TARGETS) {
  const dest = resolve(root, to);

  await mkdir(dirname(dest), { recursive: true });
  await cp(resolve(root, from), dest, { recursive: true });
}

process.stdout.write(`assets: ${TARGETS.length} targets copied\n`);
