import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Windows high contrast (forced colours) drops every box-shadow, the kit's
// focus ring among them: each kit control must show its focus with an
// outline there, on itself or on the part that draws its ring. Every
// component's page, the keyboard walking through its examples.
const registry = readFileSync('dev/registry.ts', 'utf8');
const components = [
  ...registry.matchAll(/^ {2}(C[A-Za-z]+): c[A-Za-z]+Demo,$/gm),
].map((match) => match[1]);

const STOPS = 30;

test.use({ viewport: { width: 1440, height: 900 } });

for (const name of components) {
  test(`/${name}: focus shows in forced colours`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto(`/${name}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      const main = document.querySelector<HTMLElement>('.c-layout__main');

      main?.setAttribute('tabindex', '-1');
      main?.focus();
    });

    const unseen = new Set<string>();

    for (let stop = 0; stop < STOPS; stop += 1) {
      await page.keyboard.press('Tab');

      const result = await page.evaluate(() => {
        const element = document.activeElement;

        if (!element?.closest('.c-layout__main')) {
          return { done: true };
        }

        // The kit's own controls: an example's plain HTML is the app's.
        const kitClass = [...element.classList].find((each) =>
          /^c-[a-z]/.test(each),
        );

        if (!kitClass) {
          return { done: false };
        }

        const drawn = (target: Element, pseudo?: string) => {
          const style = getComputedStyle(target, pseudo);

          return (
            style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0
          );
        };
        const rings = (target: Element) =>
          drawn(target) ||
          drawn(target, '::before') ||
          drawn(target, '::after');
        // On itself, on the part beside it (a checkbox's box) or inside it
        // (a tree item's row), or on what holds it (a field's frame).
        let seen =
          rings(element) ||
          (!!element.nextElementSibling && rings(element.nextElementSibling)) ||
          (!!element.firstElementChild && rings(element.firstElementChild));

        for (
          let parent = element.parentElement, depth = 0;
          !seen && parent && depth < 6;
          parent = parent.parentElement, depth += 1
        ) {
          seen = rings(parent);
        }

        return { done: false, unseen: seen ? undefined : kitClass };
      });

      if (result.done) {
        break;
      }

      if (result.unseen) {
        unseen.add(result.unseen);
      }
    }

    expect([...unseen], 'focused with no outline').toEqual([]);
  });
}
