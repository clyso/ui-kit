// Fails on a prop, event or slot name the kit retired (DEVELOPMENT.md,
// "Naming"; the names in use are docs/api-conventions.md), so one idea
// keeps one name as components are added. Reads dev/api.json,
// which `yarn docs:components` writes from the components' JSDoc.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const api = JSON.parse(readFileSync(resolve(root, 'dev/api.json'), 'utf8'));

// A retired prop name and the one to use. `allowed` keeps it where it means
// something else, with the reason in docs/api-conventions.md.
const PROPS = {
  open: { use: 'show' },
  visible: { use: 'show' },
  delay: { use: 'showDelay' },
  percent: { use: 'percentage' },
  progress: { use: 'percentage' },
  kind: { use: 'type' },
  subtitle: { use: 'description' },
  footnote: { use: 'note' },
  query: { use: 'search' },
  emptyTitle: { use: 'emptyText' },
  noResultsTitle: { use: 'noMatchText' },
  noResultsDescription: { use: 'noMatchDescription' },
  as: { use: 'tag' },
  tabs: { use: 'items' },
  steps: { use: 'items' },
  links: { use: 'items' },
  entries: { use: 'data' },
  // A number of lines on screen, as `<textarea rows>`; a list of rows is `data`.
  rows: { use: 'data', allowed: (prop) => prop.type === 'number' },
  // A list of lines; a number of lines before the cut is `lineClamp`.
  lines: { use: 'lineClamp', allowed: (prop) => prop.type !== 'number' },
  // Finding in a terminal's output, which hides nothing.
  searchable: { use: 'filterable', allowed: (_, name) => name === 'CTerminal' },
  // The emphasis of text; a colour is `color`.
  tone: { use: 'color', allowed: (_, name) => name === 'CText' },
  // A heading's level; a log's level filter is `v-model:filter`.
  level: { use: 'filter', allowed: (prop) => /^[\d |]+$/.test(prop.type) },
};

const EVENTS = {
  'update:value': 'update:modelValue',
  'update:active': 'update:modelValue',
  'update:current': 'update:modelValue',
  'update:selected': 'update:selectedKey or update:checkedRowKeys',
  'update:expanded': 'update:expandedRowKeys',
  'update:level': 'update:filter',
  'update:query': 'update:search',
};

const SLOTS = {
  head: '#header',
  foot: '#footer',
  'drawer-foot': '#drawer-footer',
  'item-start': '#item-prefix',
  'item-end': '#item-suffix',
  'no-results': '#no-match',
};

const COLOURS = ['success', 'warning', 'error', 'info', 'neutral'];
const problems = [];

for (const [name, entry] of Object.entries(api)) {
  for (const prop of entry.props ?? []) {
    const rule = PROPS[prop.name];

    if (rule && !rule.allowed?.(prop, name)) {
      problems.push(`${name}: prop \`${prop.name}\` → \`${rule.use}\``);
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
    if (EVENTS[event.name]) {
      problems.push(
        `${name}: event \`${event.name}\` → \`${EVENTS[event.name]}\``,
      );
    }
  }

  for (const slot of entry.slots ?? []) {
    if (SLOTS[slot.name]) {
      problems.push(
        `${name}: slot \`#${slot.name}\` → \`${SLOTS[slot.name]}\``,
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
