import type { HLJSApi, Language, Mode } from 'highlight.js';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import css from 'highlight.js/lib/languages/css';
import diff from 'highlight.js/lib/languages/diff';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import go from 'highlight.js/lib/languages/go';
import graphql from 'highlight.js/lib/languages/graphql';
import ini from 'highlight.js/lib/languages/ini';
import java from 'highlight.js/lib/languages/java';
import json from 'highlight.js/lib/languages/json';
import kotlin from 'highlight.js/lib/languages/kotlin';
import makefile from 'highlight.js/lib/languages/makefile';
import markdown from 'highlight.js/lib/languages/markdown';
import nginx from 'highlight.js/lib/languages/nginx';
import php from 'highlight.js/lib/languages/php';
import powershell from 'highlight.js/lib/languages/powershell';
import properties from 'highlight.js/lib/languages/properties';
import protobuf from 'highlight.js/lib/languages/protobuf';
import python from 'highlight.js/lib/languages/python';
import ruby from 'highlight.js/lib/languages/ruby';
import rust from 'highlight.js/lib/languages/rust';
import sql from 'highlight.js/lib/languages/sql';
import swift from 'highlight.js/lib/languages/swift';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import type { CodeLanguage } from '../../types/code';

// The ini grammar is TOML's, where a number may start any run of digits:
// in a config's untyped value (an fsid `100802c2-1ba3-…`, an address
// `10.0.1.11`, a path `/var/lib/ceph/osd/ceph-0`) the digits came out in a
// colour of their own, splitting the value. Here a number is coloured only
// when it stands alone, and `on`, `off`, `true`, `false`, `yes`, `no` only as
// whole words (TOML's pattern also took the `off` of `backoff`).
const NUMBER = /[+-]?\d[\d_]*(?:\.\d+)?(?![\w.:/-])/;
const LITERAL = /\b(?:on|off|true|false|yes|no)\b/;
// What a lone number never follows. Checked as the match begins, not in
// the pattern: Safari before 16.4 cannot parse a look back in a pattern,
// and the module would not load at all.
const PART_OF_A_VALUE = /[\w.:/-]/;

function configIni(api: HLJSApi): Language {
  const language = ini(api);
  const seen = new Set<Mode>();

  // The number and literal modes are shared by a value and an array in it.
  function retune(mode: Mode | 'self'): void {
    if (mode === 'self' || seen.has(mode)) {
      return;
    }

    seen.add(mode);

    if (mode.className === 'number') {
      delete mode.variants;
      mode.begin = NUMBER;
      mode['on:begin'] = (match, response) => {
        const before = match.input?.[(match.index ?? 0) - 1] ?? '';

        if (PART_OF_A_VALUE.test(before)) {
          response.ignoreMatch();
        }
      };
    } else if (mode.className === 'literal') {
      mode.begin = LITERAL;
    }

    mode.contains?.forEach(retune);

    if (mode.starts) {
      retune(mode.starts);
    }
  }

  language.contains.forEach(retune);

  return language;
}

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('ini', configIni);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('xml', xml);
// A <script> inside markup is highlighted under the name the HTML grammar
// asks for; TypeScript reads plain JavaScript too.
hljs.registerLanguage('javascript', typescript);
// A <style> inside markup, under the name the HTML grammar asks for.
hljs.registerLanguage('css', css);
hljs.registerLanguage('powershell', powershell);
hljs.registerLanguage('properties', properties);
hljs.registerLanguage('python', python);
hljs.registerLanguage('go', go);
hljs.registerLanguage('java', java);
hljs.registerLanguage('kotlin', kotlin);
hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('rust', rust);
hljs.registerLanguage('ruby', ruby);
hljs.registerLanguage('php', php);
hljs.registerLanguage('swift', swift);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('graphql', graphql);
hljs.registerLanguage('protobuf', protobuf);
hljs.registerLanguage('dockerfile', dockerfile);
hljs.registerLanguage('makefile', makefile);
hljs.registerLanguage('nginx', nginx);
hljs.registerLanguage('markdown', markdown);
hljs.registerLanguage('diff', diff);

const GRAMMAR: Record<Exclude<CodeLanguage, 'text'>, string> = {
  shell: 'bash',
  powershell: 'powershell',
  json: 'json',
  yaml: 'yaml',
  // The ini grammar is TOML's.
  toml: 'ini',
  ini: 'ini',
  properties: 'properties',
  xml: 'xml',
  typescript: 'javascript',
  javascript: 'javascript',
  html: 'xml',
  css: 'css',
  vue: 'xml',
  python: 'python',
  go: 'go',
  java: 'java',
  kotlin: 'kotlin',
  csharp: 'csharp',
  c: 'c',
  cpp: 'cpp',
  rust: 'rust',
  ruby: 'ruby',
  php: 'php',
  swift: 'swift',
  sql: 'sql',
  graphql: 'graphql',
  protobuf: 'protobuf',
  dockerfile: 'dockerfile',
  makefile: 'makefile',
  nginx: 'nginx',
  markdown: 'markdown',
  diff: 'diff',
};

// A Vue binding (`:prop`, `@event`, `#slot`, `v-…`) holds an expression,
// not text: its value is highlighted as TypeScript, as an editor does. The
// grammar leaves an `@` or `#` outside the attribute's span.
const BINDING =
  /((?:[@#]<span class="hljs-attr">|<span class="hljs-attr">(?::|@|#|v-))[^<]*<\/span>=<span class="hljs-string">)&quot;([\s\S]*?)&quot;<\/span>/g;

function unescape(html: string): string {
  return html
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** The code as HTML with `hljs-*` classes. Every character of the source is escaped. */
export function highlight(code: string, language: CodeLanguage): string {
  // A language the kit does not know (from an API, from untyped code) is
  // shown as text rather than breaking the page.
  const grammar = Object.hasOwn(GRAMMAR, language)
    ? GRAMMAR[language as keyof typeof GRAMMAR]
    : undefined;

  if (!grammar) {
    return escape(code);
  }

  const html = hljs.highlight(code, { language: grammar }).value;

  if (language !== 'vue') {
    return html;
  }

  return html.replace(
    BINDING,
    (_, start: string, expression: string) =>
      `${start}&quot;</span>${
        // An entity in it (`&gt;`) comes wrapped in a span of its own.
        hljs.highlight(unescape(expression.replace(/<[^>]*>/g, '')), {
          language: 'javascript',
        }).value
      }<span class="hljs-string">&quot;</span>`,
  );
}

/**
 * The code highlighted as a whole, then cut into lines: a comment or a
 * string over several lines keeps its colour on each. A span open at a line's
 * end is closed there and opened again on the next. Lines split as
 * `splitLines` splits them: any line break, no line after a final one.
 */
export function highlightLines(code: string, language: CodeLanguage): string[] {
  const text = code.replace(/\r\n|\r/g, '\n');

  if (text === '') {
    return [];
  }

  const html = highlight(text, language);
  const lines: string[] = [];
  const open: string[] = [];
  let line = '';

  for (const part of html.split(/(<span[^>]*>|<\/span>|\n)/)) {
    if (part === '\n') {
      lines.push(line + '</span>'.repeat(open.length));
      line = open.join('');
    } else if (part.startsWith('<span')) {
      open.push(part);
      line += part;
    } else if (part === '</span>') {
      open.pop();
      line += part;
    } else {
      line += part;
    }
  }

  lines.push(line);

  if (text.endsWith('\n')) {
    lines.pop();
  }

  return lines;
}
