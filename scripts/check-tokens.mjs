// Verifies that the vendored colors_and_type.css has not been hand-edited.
// The reference hash lives in src/tokens/VENDORED.md, next to the instructions
// for updating the copy.
//
// This script cannot diff against the design system itself — that is only
// reachable through Claude Design. It catches the more common mistake instead:
// a local edit to a file that must only ever be replaced wholesale.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cssPath = resolve(root, 'src/tokens/colors_and_type.css');
const docPath = resolve(root, 'src/tokens/VENDORED.md');

const actual = createHash('sha256')
  .update(readFileSync(cssPath))
  .digest('hex');

if (process.argv.includes('--print')) {
  process.stdout.write(`${actual}\n`);
  process.exit(0);
}

const expected = readFileSync(docPath, 'utf8').match(/`([a-f0-9]{64})`/)?.[1];

if (!expected) {
  process.stderr.write('VENDORED.md: no reference SHA-256 found\n');
  process.exit(1);
}

if (actual !== expected) {
  process.stderr.write(
    [
      'colors_and_type.css differs from the vendored reference.',
      `  expected: ${expected}`,
      `  actual:   ${actual}`,
      '',
      'This file is only ever updated by copying it from the design system.',
      'If the copy was refreshed on purpose, update the hash in',
      'src/tokens/VENDORED.md (`yarn tokens:hash`).',
      '',
    ].join('\n'),
  );
  process.exit(1);
}

process.stdout.write('tokens: vendored copy matches the reference\n');
