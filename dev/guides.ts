import { marked, type Token, type Tokens, type TokensList } from 'marked';
import { computed } from 'vue';
import { CODE_LANGUAGES, type CodeLanguage } from '../src';
import { href } from './base';
import { ui } from './i18n';
import { language } from './i18n/language';

// The guides are the markdown files in docs/, so the repository and the
// playground show the same text. Order is the reading order.
const ORDER = [
  'getting-started',
  'app-shell',
  'pages',
  'theming',
  'languages',
  'typography',
  'icons',
  'api-conventions',
];

const files = import.meta.glob<string>('../docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/**
 * A guide in pieces: prose as HTML, and the parts the kit draws itself —
 * code in a `CCodeBlock`, a table in a `CDataTable`.
 */
export type GuideBlock =
  | { kind: 'html'; html: string }
  | { kind: 'code'; code: string; language: CodeLanguage }
  | { kind: 'live'; name: string }
  | {
      kind: 'table';
      columns: { key: string; label: string }[];
      rows: Record<string, string>[];
    };

export interface Guide {
  slug: string;
  title: string;
  blocks: GuideBlock[];
  /** Its `##` headings, for the list of sections beside it. */
  sections: { id: string; title: string }[];
}

// A heading's anchor: its words, lower case, joined by dashes.
function anchorOf(text: string): string {
  return (
    text
      .replace(/<[^>]+>/g, '')
      .toLowerCase()
      .replace(/&[a-z]+;|&#\d+;/g, '')
      // Letters of any script, so a translated heading keeps an id.
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '')
  );
}

// Each `##` gets an id, so the list beside the guide can lead to it.
function withAnchors(html: string): string {
  return html.replace(
    /<h2>(.*?)<\/h2>/g,
    (_, text: string) =>
      `<h2 id="${anchorOf(text)}" tabindex="-1">${text}</h2>`,
  );
}

function slugOf(path: string): string {
  return path.replace(/^.*\/(.+)\.md$/, '$1');
}

// `[Icons](icons.md)` between guides becomes a playground route.
function toRoutes(html: string): string {
  return html.replace(
    /href="([a-z-]+)\.md(#[^"]*)?"/g,
    (_, slug: string, hash = '') => `href="${href(`guide/${slug}`)}${hash}"`,
  );
}

const LANGUAGES: Record<string, CodeLanguage> = {
  ...(Object.fromEntries(CODE_LANGUAGES.map((name) => [name, name])) as Record<
    CodeLanguage,
    CodeLanguage
  >),
  ts: 'typescript',
  js: 'javascript',
  sh: 'shell',
  bash: 'shell',
  ps1: 'powershell',
  yml: 'yaml',
  py: 'python',
  golang: 'go',
  kt: 'kotlin',
  cs: 'csharp',
  'c++': 'cpp',
  rs: 'rust',
  rb: 'ruby',
  proto: 'protobuf',
  docker: 'dockerfile',
  make: 'makefile',
  md: 'markdown',
  patch: 'diff',
};

function blocksOf(tokens: Token[]): GuideBlock[] {
  const blocks: GuideBlock[] = [];
  let prose: Token[] = [];

  const flush = (): void => {
    if (prose.length) {
      const list = Object.assign([...prose], { links: {} }) as TokensList;

      blocks.push({
        kind: 'html',
        html: withAnchors(toRoutes(marked.parser(list))),
      });
      prose = [];
    }
  };

  for (const token of tokens) {
    // `<!-- live: name -->`: a sample the playground draws with the kit's own
    // components; on GitHub the comment shows nothing.
    const live =
      token.type === 'html'
        ? /^<!--\s*live:\s*([\w-]+)\s*-->/.exec(token.raw.trim())
        : null;

    if (live) {
      flush();
      blocks.push({ kind: 'live', name: live[1] ?? '' });
    } else if (token.type === 'code') {
      flush();
      blocks.push({
        kind: 'code',
        code: (token as Tokens.Code).text,
        language: LANGUAGES[(token as Tokens.Code).lang ?? ''] ?? 'text',
      });
    } else if (token.type === 'table') {
      flush();

      const table = token as Tokens.Table;
      const cell = (text: string): string =>
        toRoutes(marked.parseInline(text, { async: false }));

      blocks.push({
        kind: 'table',
        columns: table.header.map((head, index) => ({
          key: `c${index}`,
          label: head.text,
        })),
        rows: table.rows.map((row, r) =>
          Object.fromEntries([
            ['id', String(r)],
            ...row.map((value, index) => [`c${index}`, cell(value.text)]),
          ]),
        ),
      });
    } else {
      prose.push(token);
    }
  }

  flush();

  return blocks;
}

function guidesOf(sources: Record<string, string>): Guide[] {
  return Object.entries(sources)
    .map(([path, source]) => {
      const tokens = marked.lexer(source);
      const heading = tokens.find(
        (token): token is Tokens.Heading =>
          token.type === 'heading' && (token as Tokens.Heading).depth === 1,
      );

      return {
        slug: slugOf(path),
        // The title goes to the page header; the rest is the body.
        title: heading?.text ?? slugOf(path),
        blocks: blocksOf(tokens.filter((token) => token !== heading)),
        sections: tokens
          .filter(
            (token): token is Tokens.Heading =>
              token.type === 'heading' && (token as Tokens.Heading).depth === 2,
          )
          .map((token) => {
            const html = marked.parseInline(token.text, { async: false });

            return {
              id: anchorOf(html),
              title: html.replace(/<[^>]+>/g, ''),
            };
          }),
      };
    })
    .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
}

/** The guides in English, the ones every language has. */
export const GUIDES: Guide[] = guidesOf(files);

// A translation of a guide: `docs/i18n/<code>/<slug>.md`.
const translatedFiles = import.meta.glob<string>('../docs/i18n/*/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const TRANSLATED: Record<string, Guide[]> = {};

for (const [path, source] of Object.entries(translatedFiles)) {
  const code = path.split('/').at(-2)!;

  (TRANSLATED[code] ??= []).push(...guidesOf({ [path]: source }));
}

/** The guides in the language picked in the header, English where none. */
export const localGuides = computed<Guide[]>(() =>
  GUIDES.map(
    (guide) =>
      TRANSLATED[language.value]?.find((own) => own.slug === guide.slug) ??
      guide,
  ),
);

export const GUIDE_PREFIX = 'guide/';

/** The changelog's route; its translation is `docs/i18n/<code>/changelog.md`. */
export const CHANGELOG = 'changelog';

// The changelog lives at the repository's root, where people look for it.
const changelogFile = import.meta.glob<string>('../CHANGELOG.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const CHANGELOG_EN = guidesOf(changelogFile)[0]!;

/**
 * The changelog in the language picked in the header, English where none.
 * Its title is the playground's word for it, as in the menu.
 */
export const localChangelog = computed<Guide>(() => ({
  ...(TRANSLATED[language.value]?.find((own) => own.slug === CHANGELOG) ??
    CHANGELOG_EN),
  slug: CHANGELOG,
  title: ui.value.changelog,
}));
