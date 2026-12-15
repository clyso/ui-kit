import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, onMounted } from 'vue';
import { useOverlayTarget } from '../../../composables/useOverlayLayer';
import CDrawer from '../CDrawer.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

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

  it('gives its attributes to the dialog, whose id the lists inside follow', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onKeydown = vi.fn();
    // What a select's list inside would be teleported to.
    const Floating = defineComponent({
      setup() {
        const target = useOverlayTarget();

        return () => h('p', { class: 'floating', 'data-to': target.value });
      },
    });

    await opened(
      {
        id: 'frankfurt',
        class: 'wide',
        'data-test': 'frankfurt',
        'aria-label': 'Frankfurt',
        onKeydown,
      },
      { default: () => h(Floating) },
    );
    const element = dialog();

    expect(element?.id).toBe('frankfurt');
    expect(element?.className).toBe('c-drawer wide');
    expect(element?.dataset.test).toBe('frankfurt');
    expect(element?.getAttribute('aria-label')).toBe('Frankfurt');
    expect(element?.getAttribute('tabindex')).toBe('-1');
    expect(
      document.body.querySelector('.floating')?.getAttribute('data-to'),
    ).toBe('#frankfurt');
    element?.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(onKeydown).toHaveBeenCalledOnce();
    // Vue's warning that a Teleport root drops them.
    expect(warn.mock.calls.join(' ')).not.toContain('Extraneous');
    warn.mockRestore();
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

  it('goes to the narrowest width on Home and the widest on End', async () => {
    const w = await opened({ width: 480 });

    edge().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
    );
    expect((await props(w)).width).toBe(400);

    edge().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    expect((await props(w)).width).toBe(
      Number(edge().getAttribute('aria-valuemax')),
    );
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

describe('CDrawer locale', () => {
  it('names its close button and edge with the provided locale’s words', async () => {
    const words = extendLocale(en, {
      common: { close: 'Shut' },
      drawer: { resize: 'Change width' },
    });

    mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CDrawer, { show: true, title: 'Frankfurt' }),
        ),
      { attachTo: document.body },
    );
    await nextTick();
    await nextTick();

    expect(edge().getAttribute('aria-label')).toBe('Change width');
    expect(dialog()?.querySelector('button[aria-label="Shut"]')).not.toBeNull();
  });
});
