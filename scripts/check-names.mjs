// Fails on a prop, event or slot name the kit retired (DEVELOPMENT.md,
// "Naming"; the names in use are docs/api-conventions.md), so one idea
// keeps one name as components are added. Reads dev/api.json,
// which `yarn docs:components` writes from the components' JSDoc.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const api = JSON.parse(readFileSync(resolve(root, 'dev/api.json'), 'utf8'));

// The retired names and the ones to use: scripts/retired-names.json, which
// the playground's demo test also reads.
const RETIRED = JSON.parse(
  readFileSync(resolve(root, 'scripts/retired-names.json'), 'utf8'),
);

// Where a retired prop name means something else, it stays; the reason is
// in docs/api-conventions.md.
const ALLOWED = {
  // A number of lines on screen, as `<textarea rows>`; a list of rows is `data`.
  rows: (prop) => prop.type === 'number',
  // A number of segments a bar is cut into (Ant `Progress`); a list of steps
  // is `items`.
  steps: (prop) => prop.type === 'number',
  // A list of lines; a number of lines before the cut is `lineClamp`.
  lines: (prop) => prop.type !== 'number',
  // Finding in a terminal's output, which hides nothing.
  searchable: (_, name) => name === 'CTerminal',
  // The emphasis of text; a colour is `color`.
  tone: (_, name) => name === 'CText',
  // A heading's level; a log's level filter is `v-model:filter`.
  level: (prop) => /^[\d |]+$/.test(prop.type),
};

const COLOURS = ['success', 'warning', 'error', 'info', 'neutral'];
const problems = [];

for (const [name, entry] of Object.entries(api)) {
  for (const prop of entry.props ?? []) {
    const use = RETIRED.props[prop.name];

    if (use && !ALLOWED[prop.name]?.(prop, name)) {
      problems.push(`${name}: prop \`${prop.name}\` → \`${use}\``);
    }

    if (
      prop.name === 'type' &&
      COLOURS.some((colour) => prop.type.includes(`"${colour}"`))
    ) {
      problems.push(`${name}: a colour in \`type\` → \`color\``);
    }

    // The accent among colours is `primary`; a font's `accent` is a font.
    if (
      /"(brand|accent)"/.test(prop.type) &&
      COLOURS.some((colour) => prop.type.includes(`"${colour}"`))
    ) {
      problems.push(
        `${name}: \`${prop.name}\` takes brand/accent → \`primary\``,
      );
    }

    // A name only a screen reader reads is `aria-label`; `label` is shown.
    // A button's label is also its tooltip, so it is shown.
    if (
      prop.name === 'label' &&
      (prop.description ?? '').startsWith('Accessible name') &&
      !/tooltip/.test(prop.description ?? '')
    ) {
      problems.push(
        `${name}: \`label\` read only by a screen reader → \`aria-label\``,
      );
    }
  }

  for (const event of entry.events ?? []) {
    if (RETIRED.events[event.name]) {
      problems.push(
        `${name}: event \`${event.name}\` → \`${RETIRED.events[event.name]}\``,
      );
    }
  }

  for (const slot of entry.slots ?? []) {
    if (RETIRED.slots[slot.name]) {
      problems.push(
        `${name}: slot \`#${slot.name}\` → \`${RETIRED.slots[slot.name]}\``,
      );
    }
  }
}

if (problems.length) {
  process.stderr.write(
    `Retired names (see docs/api-conventions.md for the ones in use):\n  ${problems.join('\n  ')}\n`,
  );
  process.exit(1);
}

process.stdout.write('names: one idea, one name\n');
