import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import ini from 'highlight.js/lib/languages/ini';
import json from 'highlight.js/lib/languages/json';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import type { CodeLanguage } from '../../types/code';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('ini', ini);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('xml', xml);
// A <script> inside markup is highlighted under the name the HTML grammar
// asks for; TypeScript reads plain JavaScript too.
hljs.registerLanguage('javascript', typescript);

const GRAMMAR: Record<Exclude<CodeLanguage, 'text'>, string> = {
  shell: 'bash',
  json: 'json',
  yaml: 'yaml',
  ini: 'ini',
  typescript: 'javascript',
  html: 'xml',
  vue: 'xml',
};

// A Vue binding (`:prop`, `@event`, `v-…`) holds an expression, not text:
// its value is highlighted as TypeScript, as an editor does.
const BINDING =
  /(<span class="hljs-attr">(?::|@|#|v-)[^<]*<\/span>=<span class="hljs-string">)&quot;([\s\S]*?)&quot;<\/span>/g;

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
        hljs.highlight(unescape(expression), { language: 'javascript' }).value
      }<span class="hljs-string">&quot;</span>`,
  );
}
