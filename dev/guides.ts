import { marked } from 'marked';

// The guides are the markdown files in docs/, so the repository and the
// playground show the same text. Order is the reading order.
const ORDER = ['getting-started', 'app-shell', 'pages', 'theming', 'icons'];

const files = import.meta.glob<string>('../docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export interface Guide {
  slug: string;
  title: string;
  html: string;
}

function slugOf(path: string): string {
  return path.replace(/^.*\/(.+)\.md$/, '$1');
}

// `[Icons](icons.md)` between guides becomes a playground route.
function toRoutes(html: string): string {
  return html.replace(/href="([a-z-]+)\.md"/g, 'href="#/guide/$1"');
}

export const GUIDES: Guide[] = Object.entries(files)
  .map(([path, source]) => ({
    slug: slugOf(path),
    title: source.match(/^# (.+)$/m)?.[1] ?? slugOf(path),
    html: toRoutes(marked.parse(source, { async: false })),
  }))
  .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

export const GUIDE_PREFIX = 'guide/';
