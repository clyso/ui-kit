import { readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Page, type Request } from '@playwright/test';

// The playground's pages: every component with a page (the registry's
// demos), every guide, the start page and the overview.
const registry = readFileSync('dev/registry.ts', 'utf8');
const components = [
  ...registry.matchAll(/^ {2}(C[A-Za-z]+): c[A-Za-z]+Demo,$/gm),
].map((match) => match[1]);
const guides = readdirSync('docs')
  .filter((file) => file.endsWith('.md'))
  .map((file) => `guide/${file.replace(/\.md$/, '')}`);
const pages = ['', 'overview', ...guides, ...components];

// What a page may say that is not the page's fault: the browser's own
// noise in a headless run.
const IGNORED = [/favicon/i, /Download the Vue Devtools/i];

// Loads a page, scrolls through it so every example is drawn, and returns
// the errors it logged.
async function visit(page: Page, path: string): Promise<string[]> {
  const errors: string[] = [];

  // Requests still loading, counted here: after the scroll, Playwright's
  // `networkidle` sometimes never comes in Firefox, with nothing loading.
  const loading = new Set<Request>();
  let lastEvent = Date.now();

  page.on('request', (request) => {
    loading.add(request);
    lastEvent = Date.now();
  });

  for (const event of ['requestfinished', 'requestfailed'] as const) {
    page.on(event, (request) => {
      loading.delete(request);
      lastEvent = Date.now();
    });
  }

  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      !IGNORED.some((pattern) => pattern.test(message.text()))
    ) {
      errors.push(message.text());
    }
  });

  await page.goto(`/${path}`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 50));
    }

    window.scrollTo(0, 0);
  });

  // What the scroll started has loaded: nothing loading, and no request
  // started or ended, for 500 ms. A request that never ends fails the page
  // by its address after 10 s, not by the test's timeout.
  const giveUp = Date.now() + 10_000;

  while (loading.size > 0 || Date.now() - lastEvent < 500) {
    if (Date.now() > giveUp) {
      throw new Error(
        `Still loading after 10 s: ${[...loading].map((request) => request.url()).join(', ')}`,
      );
    }

    await page.waitForTimeout(100);
  }

  return errors;
}

for (const width of [1440, 390]) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const path of pages) {
      test(`/${path}`, async ({ page }) => {
        const errors = await visit(page, path);

        expect(errors, 'errors in the console').toEqual([]);

        // Nothing makes the page scroll sideways.
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );

        expect(overflow, 'wider than the window by').toBeLessThanOrEqual(1);

        // No playground or example draws nothing: a component with no width
        // of its own squeezed to zero once (the skeleton's).
        const empty = await page.evaluate(() =>
          [...document.querySelectorAll('.page__playground, .page__context')]
            .filter((element) => {
              const box = element.getBoundingClientRect();

              return box.width < 2 || box.height < 2;
            })
            .map(
              (element) =>
                element.closest('[id]')?.id ?? element.className.toString(),
            ),
        );

        expect(empty, 'examples drawn empty').toEqual([]);
      });
    }
  });
}
