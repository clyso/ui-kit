import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// axe on every page, in each theme: no WCAG 2.2 AA failure it can find
// (names, roles, contrast, focusable scroll regions). It finds about half of
// what a person with a screen reader would; the rest is checked by hand.
const registry = readFileSync('dev/registry.ts', 'utf8');
const components = [
  ...registry.matchAll(/^ {2}(C[A-Za-z]+): c[A-Za-z]+Demo,$/gm),
].map((match) => match[1]);
const pages = ['', 'overview', ...components];

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// No motion: a colour caught halfway through a transition is not a failure.
test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

for (const theme of ['light', 'dark', 'hc']) {
  test.describe(theme, () => {
    for (const path of pages) {
      test(`/${path}`, async ({ page }) => {
        await page.goto(`/${path}?theme=${theme}`, {
          waitUntil: 'networkidle',
        });

        // Examples are drawn as they come into view.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 50));
          }

          window.scrollTo(0, 0);
        });
        await page.waitForLoadState('networkidle');

        const { violations } = await new AxeBuilder({ page })
          .withTags(TAGS)
          .analyze();
        const found = violations.flatMap((violation) =>
          violation.nodes.map(
            (node) =>
              `${violation.id}: ${node.target.join(' ')} — ${node.failureSummary}`,
          ),
        );

        expect(found, 'axe violations').toEqual([]);
      });
    }
  });
}
