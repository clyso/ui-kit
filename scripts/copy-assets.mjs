// Copies what the Vite build does not handle: vendored tokens, fonts and the
// style entry point. Paths inside the CSS are relative, so the dist layout has
// to mirror the src layout:
//
//   dist/styles/index.css  ->  @import '../tokens/colors_and_type.css'
//   dist/tokens/*.css      ->  url('./fonts/…')
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dropUnshippedFaces } from './drop-unshipped-faces.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const TARGETS = [
  ['src/tokens/colors_and_type.css', 'dist/tokens/colors_and_type.css'],
  ['src/tokens/theme-scopes.css', 'dist/tokens/theme-scopes.css'],
  ['src/tokens/density.css', 'dist/tokens/density.css'],
  ['src/tokens/components.css', 'dist/tokens/components.css'],
  ['src/tokens/base.css', 'dist/tokens/base.css'],
  ['src/tokens/scrollbar.css', 'dist/tokens/scrollbar.css'],
  ['src/tokens/fonts.css', 'dist/tokens/fonts.css'],
  ['src/tokens/fonts', 'dist/tokens/fonts'],
  ['src/styles/index.css', 'dist/styles/index.css'],
];

for (const [from, to] of TARGETS) {
  const dest = resolve(root, to);

  await mkdir(dirname(dest), { recursive: true });
  await cp(resolve(root, from), dest, { recursive: true });
}

// The vendored tokens without the faces the kit does not ship: the TTFs
// and the paid NeueMachina.
const tokens = resolve(root, 'dist/tokens/colors_and_type.css');

await writeFile(tokens, dropUnshippedFaces(await readFile(tokens, 'utf8')));

process.stdout.write(`assets: ${TARGETS.length} targets copied\n`);
