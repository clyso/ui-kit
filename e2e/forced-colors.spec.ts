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

// A control's state, not its focus: in forced colours a ticked box, a
// chosen radio, a switch that is on must look different from an empty one.
// Their marks are drawn in system colours. The inside of each, away from
// its edge, is compared point by point.
const STATES = [
  {
    page: 'CCheckbox',
    on: '.c-checkbox--checked:not(.c-checkbox--disabled) .c-checkbox__box',
    off: '.c-checkbox:not(.c-checkbox--checked, .c-checkbox--indeterminate, .c-checkbox--disabled) .c-checkbox__box',
  },
  {
    page: 'CCheckbox',
    on: '.c-checkbox--indeterminate:not(.c-checkbox--disabled) .c-checkbox__box',
    off: '.c-checkbox:not(.c-checkbox--checked, .c-checkbox--indeterminate, .c-checkbox--disabled) .c-checkbox__box',
  },
  {
    page: 'CRadioGroup',
    on: '.c-radio--checked:not(.c-radio--disabled) .c-radio__box',
    off: '.c-radio:not(.c-radio--checked, .c-radio--disabled) .c-radio__box',
  },
  {
    page: 'CSwitch',
    on: '.c-switch--on:not(.c-switch--disabled) .c-switch__track',
    off: '.c-switch:not(.c-switch--on, .c-switch--disabled) .c-switch__track',
  },
];

for (const state of STATES) {
  test(`/${state.page}: ${state.on.split(' ')[0]} shows its state in forced colours`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto(`/${state.page}`, { waitUntil: 'networkidle' });

    const picture = async (selector: string): Promise<string> => {
      const element = page.locator(`.c-layout__main ${selector}`).first();

      await element.scrollIntoViewIfNeeded();

      return (await element.screenshot()).toString('base64');
    };

    const pictures = [await picture(state.on), await picture(state.off)];
    const differing = await page.evaluate(async (both) => {
      const read = async (data: string) => {
        const image = new Image();

        image.src = `data:image/png;base64,${data}`;
        await image.decode();

        const canvas = document.createElement('canvas');

        canvas.width = image.width;
        canvas.height = image.height;

        const context = canvas.getContext('2d')!;

        context.drawImage(image, 0, 0);

        return context.getImageData(0, 0, image.width, image.height);
      };
      const [lit, empty] = await Promise.all(both.map(read));
      // The colour at a share of the way across and down.
      const at = (image: ImageData, x: number, y: number) => {
        const index =
          (Math.floor(y * image.height) * image.width +
            Math.floor(x * image.width)) *
          4;

        return image.data.slice(index, index + 3);
      };
      const POINTS = 10;
      let differ = 0;

      for (let row = 0; row < POINTS; row += 1) {
        for (let column = 0; column < POINTS; column += 1) {
          const x = 0.2 + (0.6 * column) / (POINTS - 1);
          const y = 0.2 + (0.6 * row) / (POINTS - 1);
          const a = at(lit!, x, y);
          const b = at(empty!, x, y);
          const distance =
            Math.abs(a[0]! - b[0]!) +
            Math.abs(a[1]! - b[1]!) +
            Math.abs(a[2]! - b[2]!);

          if (distance > 96) {
            differ += 1;
          }
        }
      }

      return differ / (POINTS * POINTS);
    }, pictures);

    expect(
      differing,
      'share of the inside that on and off differ',
    ).toBeGreaterThan(0.25);
  });
}
