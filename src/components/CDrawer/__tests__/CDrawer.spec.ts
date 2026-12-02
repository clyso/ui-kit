import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { defineComponent, h, nextTick, onMounted } from 'vue';
import CDrawer from '../CDrawer.vue';

enableAutoUnmount(afterEach);

// jsdom has the element but not its modal behaviour.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
  Object.defineProperty(window, 'innerWidth', { value: 1600, writable: true });
});

function dialog(): HTMLDialogElement | null {
  return document.body.querySelector('dialog');
}

function edge(): HTMLElement {
  return document.body.querySelector<HTMLElement>('[role="separator"]')!;
}

async function opened(
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
): Promise<VueWrapper> {
  const wrapper: VueWrapper = mount(CDrawer, {
    props: {
      show: true,
      title: 'Frankfurt',
      'onUpdate:show': (show: boolean) => void wrapper.setProps({ show }),
      'onUpdate:width': (width: number) => void wrapper.setProps({ width }),
      ...props,
    },
    slots: slots as never,
    attachTo: document.body,
  });

  await nextTick();
  await nextTick();

  return wrapper;
}

const props = (w: VueWrapper) => w.props() as { show: boolean; width: number };

describe('CDrawer', () => {
  it('opens as a modal dialog named by its title', async () => {
    await opened({ eyebrow: 'Cluster', description: 'Reef 18.2.7' });
    const element = dialog();

    expect(element?.hasAttribute('open')).toBe(true);
    expect(
      document.getElementById(element?.getAttribute('aria-labelledby') ?? '')
        ?.textContent,
    ).toContain('Frankfurt');
    expect(element?.textContent).toContain('Cluster');
    expect(element?.textContent).toContain('Reef 18.2.7');
  });

  it('draws its body only once the dialog is open, so it can measure itself', async () => {
    const openOnMount: boolean[] = [];
    const Measures = defineComponent({
      setup() {
        let element: HTMLElement | null = null;

        onMounted(() =>
          openOnMount.push(!!element?.closest('dialog')?.hasAttribute('open')),
        );

        return () => h('p', { ref: (e) => (element = e as HTMLElement) });
      },
    });

    const wrapper = await opened(
      { show: false },
      { default: () => h(Measures) },
    );

    await wrapper.setProps({ show: true });
    await nextTick();
    await nextTick();

    expect(openOnMount).toEqual([true]);
  });

  it('is described by its description line, as a modal is', async () => {
    await opened({ description: 'Reef 18.2.7' });
    const element = dialog();

    expect(
      document.getElementById(element?.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toContain('Reef 18.2.7');
  });

  it('closes on Esc, a click on the scrim and the close button', async () => {
    const w = await opened();

    dialog()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
    );
    expect((await props(w)).show).toBe(false);

    await w.setProps({ show: true });
    await nextTick();
    dialog()?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    dialog()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect((await props(w)).show).toBe(false);

    await w.setProps({ show: true });
    await nextTick();
    document.body.querySelector<HTMLElement>('[aria-label="Close"]')?.click();
    expect((await props(w)).show).toBe(false);
  });

  it('stays open while persistent', async () => {
    const w = await opened({ persistent: true });

    dialog()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
    );
    dialog()?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    dialog()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect((await props(w)).show).toBe(true);
  });

  it('resizes from its edge by keys, within 400 to 800, and resets on a double click', async () => {
    const w = await opened({ width: 480 });

    edge().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    expect((await props(w)).width).toBe(496);

    await w.setProps({ width: 2000 });
    await nextTick();
    expect(edge().getAttribute('aria-valuenow')).toBe('800');

    await w.setProps({ width: 100 });
    await nextTick();
    expect(edge().getAttribute('aria-valuenow')).toBe('400');

    edge().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect((await props(w)).width).toBe(480);
  });

  it('puts the note under the actions', async () => {
    await opened(
      {},
      {
        footer: () => h('button', 'Restart managers'),
        note: () => 'Restarts every manager once.',
      },
    );
    const footer = document.body.querySelector('.c-drawer__footer');

    expect(footer?.lastElementChild?.classList.contains('c-drawer__note')).toBe(
      true,
    );
    expect(footer?.textContent).toContain('Restarts every manager once.');
  });

  it('has no foot when there are no actions', async () => {
    await opened({}, { default: () => h('p', 'Body') });

    expect(document.body.querySelector('.c-drawer__footer')).toBeNull();
    expect(document.body.querySelector('.c-drawer__body')?.textContent).toBe(
      'Body',
    );
  });
});
