// Checks how the kit's components are written wherever people read or copy
// them: the components' own templates, the playground's examples and the code
// it shows, the guides, each component's usage notes. Every attribute on a
// kit tag must be a prop, a `v-model` or an event of that component
// (dev/api.json), and a fixed value must be one its prop takes. A renamed
// prop left in a guide fails here.
//
// Templates are read by Vue's own parser: a `.vue` file's template; in code,
// every string and comment that holds a kit tag (the code the playground
// shows); in Markdown, every code block and code span. The demo configs,
// which hand props as objects, are checked by dev/__tests__/demos.spec.ts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseTemplate } from '@vue/compiler-dom';
import ts from 'typescript';
import { parse as parseSfc } from 'vue/compiler-sfc';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const api = JSON.parse(readFileSync(join(root, 'dev/api.json'), 'utf8'));
const camel = (name) => name.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const pascal = (name) => camel(name).replace(/^./, (c) => c.toUpperCase());
const KIT_TAG = /<(C[A-Z]|c-[a-z])/;

// Attributes any element takes, which reach the component's root or control.
const PLAIN = new Set([
  'class',
  'style',
  'key',
  'ref',
  'id',
  'role',
  'title',
  'name',
  'tabindex',
  'autocomplete',
  'autofocus',
  'href',
  'target',
  'rel',
  'spellcheck',
  'inputmode',
  'enterkeyhint',
  'form',
]);
const NATIVE_EVENTS = new Set([
  'click',
  'dblclick',
  'keydown',
  'keyup',
  'focus',
  'blur',
  'focusin',
  'focusout',
  'input',
  'change',
  'submit',
  'pointerdown',
  'pointerenter',
  'pointerleave',
  'mouseenter',
  'mouseleave',
  'contextmenu',
  'beforeinput',
]);

const NODE_ELEMENT = 1;
const NODE_ATTRIBUTE = 6;
const NODE_DIRECTIVE = 7;

function walk(dir, test) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    if (statSync(path).isDirectory()) {
      return name === 'node_modules' || name === '__tests__' || name === 'mock'
        ? []
        : walk(path, test);
    }

    return test(path) ? [path] : [];
  });
}

// ── Where templates are: each a source and the file line it starts on ──

/** Strings and comments in code that hold a kit tag. */
function codeTemplates(code, line) {
  const file = ts.createSourceFile('code.ts', code, ts.ScriptTarget.Latest);
  const found = [];
  const comments = new Set();
  const lineOf = (pos) => file.getLineAndCharacterOfPosition(pos).line + line;

  function visit(node) {
    let text;

    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      text = node.text;
    } else if (ts.isTemplateExpression(node)) {
      // `${…}` stands for a value: `:rows="${name}"` reads `:rows="x"`.
      text =
        node.head.text +
        node.templateSpans.map((span) => `x${span.literal.text}`).join('');
    }

    if (text !== undefined && KIT_TAG.test(text)) {
      found.push({ source: text, line: lineOf(node.getStart(file)) });
    }

    for (const range of [
      ...(ts.getLeadingCommentRanges(code, node.pos) ?? []),
      ...(ts.getTrailingCommentRanges(code, node.end) ?? []),
    ]) {
      if (!comments.has(range.pos)) {
        comments.add(range.pos);
        found.push(
          ...codeSpans(code.slice(range.pos, range.end), lineOf(range.pos)),
        );
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(file);

  return found;
}

/** Code spans in prose or a comment that hold a kit tag: `<CField label="Files">`. */
function codeSpans(text, line) {
  return [...text.matchAll(/`([^`\n]+)`/g)]
    .filter((match) => KIT_TAG.test(match[1]))
    .map((match) => ({
      source: match[1],
      line: line + text.slice(0, match.index).split('\n').length - 1,
    }));
}

function sfcTemplates(text, line) {
  const { descriptor } = parseSfc(text);
  const found = [];

  if (descriptor.template) {
    found.push({
      source: descriptor.template.content,
      line: line + descriptor.template.loc.start.line - 1,
    });
  }

  for (const block of [descriptor.script, descriptor.scriptSetup]) {
    if (block) {
      found.push(
        ...codeTemplates(block.content, line + block.loc.start.line - 1),
      );
    }
  }

  return found;
}

function markdownTemplates(text) {
  const found = [];
  const fence = /^([ \t]*)(`{3,})([\w-]*)[^\n]*\n([\s\S]*?)^\1\2[ \t]*$/gm;
  let prose = text;

  for (const match of text.matchAll(fence)) {
    const [whole, , , lang, body] = match;
    const line = text.slice(0, match.index).split('\n').length + 1;

    // The fence is blanked out of the prose, keeping its lines.
    prose =
      prose.slice(0, match.index) +
      whole.replace(/[^\n]/g, ' ') +
      prose.slice(match.index + whole.length);

    // A whole file opens with its `<template>` or `<script>`; a snippet
    // with a `<template #slot>` inside is only a template.
    const wholeFile = /^\s*<(template|script)(\s+(lang|setup)\b[^>]*)?>/;

    if (/^(ts|js|typescript|javascript)$/.test(lang)) {
      found.push(...codeTemplates(body, line));
    } else if (wholeFile.test(body)) {
      found.push(...sfcTemplates(body, line));
    } else if (KIT_TAG.test(body)) {
      found.push({ source: body, line });
    }
  }

  return [...found, ...codeSpans(prose, 1)];
}

function templatesOf(file, text) {
  if (file.endsWith('.vue')) {
    return sfcTemplates(text, 1);
  }

  if (file.endsWith('.md')) {
    return markdownTemplates(text);
  }

  return codeTemplates(text, 1);
}

// ── What a kit tag is written with ──

const problems = [];
const checked = new Set();
let tags = 0;

function checkTag(element, at) {
  const tag = element.tag.startsWith('c-') ? pascal(element.tag) : element.tag;
  const entry = api[tag];

  if (!entry) {
    return;
  }

  tags += 1;

  const props = new Map((entry.props ?? []).map((prop) => [prop.name, prop]));
  const events = new Set((entry.events ?? []).map((event) => event.name));
  const where = (node) => at(node.loc.start.line);

  for (const attr of element.props) {
    if (attr.type === NODE_DIRECTIVE) {
      // `v-bind="…"`, `v-on="…"` and `:[name]` say nothing to check.
      if (attr.arg && !attr.arg.isStatic) {
        continue;
      }

      const arg = attr.arg?.content;

      if (attr.name === 'on' && arg) {
        const event = arg;
        // A handler declared as a prop (`onConfirm`) is listened to as `@confirm`.
        const handler = `on${pascal(event.replace(/:/g, '-'))}`;

        if (
          !props.has(handler) &&
          !events.has(event) &&
          !events.has(camel(event)) &&
          !events.has(
            event.replace(/^update:(.*)$/, (_, m) => `update:${camel(m)}`),
          ) &&
          !NATIVE_EVENTS.has(event)
        ) {
          problems.push(`${where(attr)} <${tag}> has no event @${event}`);
        }
      } else if (attr.name === 'model') {
        const model = arg ? camel(arg) : 'modelValue';

        if (!props.has(model)) {
          problems.push(`${where(attr)} <${tag}> has no ${attr.rawName}`);
        }
      } else if (attr.name === 'bind' && arg) {
        checkProp(tag, props, arg, undefined, where(attr));
      }

      continue;
    }

    if (attr.type === NODE_ATTRIBUTE) {
      checkProp(tag, props, attr.name, attr.value?.content, where(attr));
    }
  }
}

function checkProp(tag, props, name, value, where) {
  if (
    PLAIN.has(name) ||
    name.startsWith('data-') ||
    (name.startsWith('aria-') && !props.has(camel(name)))
  ) {
    return;
  }

  const prop = props.get(camel(name)) ?? props.get(name);

  if (!prop) {
    problems.push(`${where} <${tag}> has no prop ${name}`);
  } else if (
    value !== undefined &&
    prop.values &&
    !prop.values.includes(value)
  ) {
    // A fixed value must be one of the literals the prop takes.
    problems.push(
      `${where} <${tag} ${name}="${value}"> takes ${prop.values.map((v) => `"${v}"`).join(' | ')}`,
    );
  }
}

function visitNodes(nodes, at) {
  for (const node of nodes) {
    if (node.type === NODE_ELEMENT) {
      checkTag(node, at);
    }

    if (node.children) {
      visitNodes(node.children, at);
    }
  }
}

const files = [
  ...walk(join(root, 'src'), (path) => /\.(vue|md)$/.test(path)),
  ...walk(join(root, 'dev'), (path) => /\.(vue|ts)$/.test(path)),
  ...walk(join(root, 'docs'), (path) => path.endsWith('.md')),
  join(root, 'README.md'),
];

for (const file of files) {
  const text = readFileSync(file, 'utf8');

  for (const template of templatesOf(file, text)) {
    const at = (line) => `${relative(root, file)}:${template.line + line - 1}`;
    let ast;

    try {
      ast = parseTemplate(template.source, { onError() {}, onWarn() {} });
    } catch {
      continue;
    }

    checked.add(file);
    visitNodes(ast.children, at);
  }
}

if (problems.length) {
  process.stderr.write(
    `Kit tags written with what the component does not take:\n  ${[...new Set(problems)].join('\n  ')}\n`,
  );
  process.exit(1);
}

process.stdout.write(
  `usage: ${tags} kit tags in ${checked.size} files, each as its component takes it\n`,
);
