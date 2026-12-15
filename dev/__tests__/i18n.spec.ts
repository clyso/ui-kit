// Every language of the kit translates the whole playground: its own words,
// every component page, every API table and every guide. A component, an
// example or a description added in English and not in a language fails here.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ApiFile, DemoTexts } from '../i18n';
import { apiSource, demoSource } from '../i18n/source';
import { uiEn } from '../i18n/ui';

const root = resolve(__dirname, '../..');
const CODES = readdirSync(resolve(root, 'src/i18n/lang')).map((file) =>
  file.replace(/\.ts$/, ''),
);

const json = <T>(path: string): T =>
  JSON.parse(readFileSync(resolve(root, path), 'utf8')) as T;

// Each path of a string in `english` that `own` has no non-empty string for.
function missing(english: unknown, own: unknown, path = ''): string[] {
  if (typeof english === 'string') {
    return typeof own === 'string' && own.trim() ? [] : [path];
  }

  if (typeof english === 'function') {
    return typeof own === 'function' ? [] : [path];
  }

  if (english && typeof english === 'object') {
    return Object.entries(english).flatMap(([key, value]) =>
      missing(
        value,
        (own as Record<string, unknown> | undefined)?.[key],
        path ? `${path}.${key}` : key,
      ),
    );
  }

  return [];
}

const uiFiles = import.meta.glob<{ default: typeof uiEn }>('../i18n/*/ui.ts', {
  eager: true,
});
const GUIDES = readdirSync(resolve(root, 'docs')).filter((file) =>
  file.endsWith('.md'),
);

it('the languages are found', () => {
  expect(CODES.length).toBeGreaterThan(0);
});

describe.each(CODES)('%s', (code) => {
  it('has every playground word', () => {
    const own = uiFiles[`../i18n/${code}/ui.ts`]?.default;

    expect(own, `dev/i18n/${code}/ui.ts`).toBeDefined();
    expect(missing(uiEn, own)).toEqual([]);
  });

  it('has every component page', () => {
    const own = json<Record<string, DemoTexts>>(`dev/i18n/${code}/demos.json`);

    expect(missing(demoSource(), own)).toEqual([]);
  });

  it('has every API description', () => {
    const own = json<ApiFile>(`dev/i18n/${code}/api.json`);

    expect(missing(apiSource(), own)).toEqual([]);
  });

  it('has every guide', () => {
    const own = readdirSync(resolve(root, `docs/i18n/${code}`));

    expect(GUIDES.filter((file) => !own.includes(file))).toEqual([]);
  });

  // The changelog lives at the root; its translation beside the guides'.
  it('has the changelog', () => {
    const own = readdirSync(resolve(root, `docs/i18n/${code}`));

    expect(own).toContain('changelog.md');
  });
});
