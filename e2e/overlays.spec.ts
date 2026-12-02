import { expect, test, type Locator, type Page } from '@playwright/test';

// What opens over the page, in a real browser: it opens next to its trigger
// and inside the window, Escape closes it, and the focus comes back to the
// trigger. Each engine, a desktop and a phone window, with motion and with
// motion reduced.

// A popup next to its trigger: the playground page, the example's id, the
// key that opens it from the trigger, and whether the focus moves into it
// (a menu) or stays on the trigger (a listbox, a picker, a popover whose
// content is read where it opens).
const ANCHORED = [
  { page: 'CDropdown', example: 'commands', key: 'Enter', focusInside: true },
  {
    page: 'CPopover',
    example: 'title-and-footer',
    key: 'Enter',
    focusInside: false,
  },
  {
    page: 'CPopconfirm',
    example: 'waiting-for-the-server',
    key: 'Enter',
    focusInside: false,
  },
  { page: 'CSelect', example: 'icons', key: 'ArrowDown', focusInside: false },
  {
    page: 'CTreeSelect',
    example: 'states',
    key: 'ArrowDown',
    focusInside: false,
  },
  {
    page: 'CDateTimePicker',
    example: 'playground',
    key: 'ArrowDown',
    focusInside: false,
  },
];

// A dialog over the whole page: the button that opens it, and its panel.
const MODAL = [
  {
    page: 'CModal',
    example: 'a-decision',
    trigger: 'Pause replication',
    panel: '.c-modal__panel',
  },
  {
    page: 'CDrawer',
    example: 'tabs-and-one-main-action',
    trigger: 'Open Frankfurt',
    panel: '.c-drawer__panel',
  },
];

// Waits for what moves in to stop: a box measured mid-slide is not where
// it lands.
async function settled(locator: Locator): Promise<void> {
  await locator.evaluate((element) =>
    Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  );
}

async function box(locator: Locator) {
  const rect = await locator.boundingBox();

  expect(rect, 'drawn').not.toBeNull();

  return rect!;
}

// Wholly inside the window, a pixel of rounding allowed. Polled: a panel
// that grows as it fills is placed again on the next frame.
async function expectInWindow(page: Page, panel: Locator): Promise<void> {
  const { width, height } = page.viewportSize()!;

  await expect
    .poll(async () => {
      const rect = await box(panel);

      return (
        rect.x >= -1 &&
        rect.y >= -1 &&
        rect.x + rect.width <= width + 1 &&
        rect.y + rect.height <= height + 1
      );
    }, 'inside the window')
    .toBe(true);
}

// Touching the trigger or a small gap away, on any side.
async function expectNextTo(trigger: Locator, panel: Locator): Promise<void> {
  await expect
    .poll(async () => {
      const a = await box(trigger);
      const b = await box(panel);
      const dx = Math.max(a.x - (b.x + b.width), b.x - (a.x + a.width), 0);
      const dy = Math.max(a.y - (b.y + b.height), b.y - (a.y + a.height), 0);

      return Math.hypot(dx, dy);
    }, 'gap to the trigger')
    .toBeLessThanOrEqual(16);
}

for (const motion of ['no-preference', 'reduce'] as const) {
  for (const width of [1440, 390]) {
    test.describe(`${width} px, motion ${motion}`, () => {
      test.use({ viewport: { width, height: 900 }, reducedMotion: motion });

      for (const item of ANCHORED) {
        test(`${item.page}: opens by its trigger, Escape closes`, async ({
          page,
        }) => {
          await page.goto(`/${item.page}`, { waitUntil: 'networkidle' });

          const trigger = page
            .locator(`#${item.example} [aria-haspopup]`)
            .first();

          // Safari leaves the focus on the page after a click, not on the
          // button: Escape must close it all the same.
          await trigger.click();
          await expect(trigger).toHaveAttribute('aria-expanded', 'true');

          const panel = page.locator(
            `#${await trigger.getAttribute('aria-controls')}`,
          );

          await expect(panel).toBeVisible();
          await settled(panel);
          await expectInWindow(page, panel);
          await expectNextTo(trigger, panel);

          if (item.focusInside) {
            await expect
              .poll(() =>
                panel.evaluate((element) =>
                  element.contains(document.activeElement),
                ),
              )
              .toBe(true);
          }

          await page.keyboard.press('Escape');
          await expect(panel).toBeHidden();
          await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        });

        test(`${item.page}: from the keyboard, Escape gives the focus back`, async ({
          page,
        }) => {
          await page.goto(`/${item.page}`, { waitUntil: 'networkidle' });

          const trigger = page
            .locator(`#${item.example} [aria-haspopup]`)
            .first();

          await trigger.focus();
          await page.keyboard.press(item.key);
          await expect(trigger).toHaveAttribute('aria-expanded', 'true');
          await page.keyboard.press('Escape');
          await expect(trigger).toHaveAttribute('aria-expanded', 'false');
          await expect(trigger).toBeFocused();
        });
      }

      test('CTooltip: shows on hover and on focus, Escape hides it', async ({
        page,
      }) => {
        await page.goto('/CTooltip', { waitUntil: 'networkidle' });

        const trigger = page
          .locator('#long-text')
          .getByRole('button', { name: 'Why paused?' });
        const tip = page.getByRole('tooltip');

        await trigger.hover();
        await expect(tip).toBeVisible();
        await settled(tip);
        await expectInWindow(page, tip);
        await expectNextTo(trigger, tip);
        await expect(trigger).toHaveAttribute(
          'aria-describedby',
          (await tip.getAttribute('id'))!,
        );

        // WCAG 1.4.13: dismissed without moving the pointer away.
        await page.keyboard.press('Escape');
        await expect(tip).toBeHidden();

        await page.mouse.move(0, 0);
        await trigger.focus();
        await expect(tip).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(tip).toBeHidden();
        await expect(trigger).toBeFocused();
      });

      for (const item of MODAL) {
        test(`${item.page}: holds the focus, Escape closes and gives it back`, async ({
          page,
        }) => {
          await page.goto(`/${item.page}`, { waitUntil: 'networkidle' });

          const trigger = page
            .locator(`#${item.example}`)
            .getByRole('button', { name: item.trigger });

          // From the keyboard: Safari does not focus a button it clicks,
          // so a click leaves nothing to give the focus back to.
          await trigger.focus();
          await page.keyboard.press('Enter');

          const dialog = page.locator('dialog[open]');
          const panel = dialog.locator(item.panel);

          await expect(panel).toBeVisible();
          await settled(panel);
          await expectInWindow(page, panel);
          await expect
            .poll(() =>
              dialog.evaluate((element) =>
                element.contains(document.activeElement),
              ),
            )
            .toBe(true);

          // Modal: the rest of the page cannot be reached while it is open.
          expect(
            await dialog.evaluate((element) => element.matches(':modal')),
          ).toBe(true);

          await page.keyboard.press('Escape');
          await expect(dialog).toHaveCount(0);
          await expect(trigger).toBeFocused();
        });
      }
    });
  }
}
