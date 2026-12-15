import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, KeepAlive, nextTick, ref } from 'vue';
import type { SelectEntry } from '../../../types/select';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CCommandPalette from '../CCommandPalette.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

enableAutoUnmount(afterEach);

const CLUSTERS: SelectEntry[] = [
  { value: 'production', label: 'Production', description: 'Frankfurt' },
  { value: 'backup', label: 'Backup', description: 'Stockholm' },
];

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
});

async function settle() {
  await nextTick();
  await nextTick();
}

function dialog(): HTMLDialogElement | null {
  return document.body.querySelector('dialog');
}

describe('CCommandPalette', () => {
  it('opens with Ctrl+K and shows the count', async () => {
    const wrapper = mount(CCommandPalette, {
      props: { options: CLUSTERS },
      attachTo: document.body,
    });

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
    );
    await settle();

    expect(wrapper.emitted('update:show')).toEqual([[true]]);
  });

  it('closes when a row is picked, and passes it on', async () => {
    const wrapper = mount(CCommandPalette, {
      props: { options: CLUSTERS, show: true, hotkey: false },
      attachTo: document.body,
    });

    await settle();

    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(
      document.body.querySelector('.c-search-list__count')?.textContent,
    ).toBe('2/2');

    (
      document.body.querySelectorAll('[role="option"]')[1] as HTMLElement
    ).click();

    expect(wrapper.emitted('select')?.[0]?.[0]).toBe('backup');
    expect(wrapper.emitted('update:show')).toEqual([[false]]);
  });

  it('closes on Esc', async () => {
    const wrapper = mount(CCommandPalette, {
      props: { options: CLUSTERS, show: true, hotkey: false },
      attachTo: document.body,
    });

    await settle();

    const cancel = new Event('cancel', { cancelable: true });

    dialog()?.dispatchEvent(cancel);

    expect(cancel.defaultPrevented).toBe(true);
    expect(wrapper.emitted('update:show')).toEqual([[false]]);
  });

  it('answers no key while its page, kept by KeepAlive, is away', async () => {
    const page = ref<'kept' | 'other'>('kept');
    const show = ref(false);
    const KeptPage = defineComponent({
      name: 'KeptPage',
      setup: () => () =>
        h(CCommandPalette, {
          options: CLUSTERS,
          show: show.value,
          'onUpdate:show': (value: boolean) => (show.value = value),
        }),
    });
    const OtherPage = defineComponent({
      name: 'OtherPage',
      render: () => h('p'),
    });
    const ctrlK = () =>
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
      );

    mount(
      defineComponent({
        setup: () => () =>
          h(KeepAlive, null, [
            page.value === 'kept' ? h(KeptPage) : h(OtherPage),
          ]),
      }),
      { attachTo: document.body },
    );
    await settle();

    page.value = 'other';
    await settle();
    ctrlK();
    await settle();

    expect(show.value).toBe(false);

    page.value = 'kept';
    await settle();
    ctrlK();
    await settle();

    expect(show.value).toBe(true);
  });

  it('leaves with its page, kept by KeepAlive, and is open again when it is back', async () => {
    const page = ref<'kept' | 'other'>('kept');
    const KeptPage = defineComponent({
      name: 'KeptPage',
      setup: () => () =>
        h(CCommandPalette, { options: CLUSTERS, show: true, hotkey: false }),
    });
    const OtherPage = defineComponent({
      name: 'OtherPage',
      render: () => h('p'),
    });

    mount(
      defineComponent({
        setup: () => () =>
          h(KeepAlive, null, [
            page.value === 'kept' ? h(KeptPage) : h(OtherPage),
          ]),
      }),
      { attachTo: document.body },
    );
    await settle();

    expect(dialog()?.hasAttribute('open')).toBe(true);

    page.value = 'other';
    await settle();
    // The browser's `close` event, which follows a close.
    dialog()?.dispatchEvent(new Event('close'));

    // The next page is not held under a dialog it cannot see.
    expect(document.querySelector('dialog[open]')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');

    page.value = 'kept';
    await settle();

    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });

  it('ignores the key when hotkey is off', async () => {
    const wrapper = mount(CCommandPalette, {
      props: { options: CLUSTERS, hotkey: false },
      attachTo: document.body,
    });

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
    );
    await settle();

    expect(wrapper.emitted('update:show')).toBeUndefined();
  });

  it('gives its attributes to the dialog', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CCommandPalette, {
      props: {
        options: CLUSTERS,
        show: true,
        hotkey: false,
        id: 'go-to',
        class: 'wide',
        'data-test': 'go-to',
        'aria-label': 'Go to',
      },
      attachTo: document.body,
    });
    await settle();
    const element = dialog();

    expect(element?.id).toBe('go-to');
    expect(element?.className).toBe('c-command-palette wide');
    expect(element?.dataset.test).toBe('go-to');
    // The app's name in place of the search's placeholder.
    expect(element?.getAttribute('aria-label')).toBe('Go to');
    // Vue's warning that a Teleport root drops them.
    expect(warn.mock.calls.join(' ')).not.toContain('Extraneous');
    warn.mockRestore();
  });

  it('opens inside a scoped config provider, so it takes its theme', async () => {
    const wrapper = mount(CConfigProvider, {
      props: { target: 'self', theme: 'dark' },
      slots: {
        default: () =>
          h(CCommandPalette, { options: CLUSTERS, show: true, hotkey: false }),
      },
      attachTo: document.body,
    });

    await flushPromises();

    expect(
      wrapper.find('.c-config-provider__layer').find('dialog').exists(),
    ).toBe(true);
  });

  it('takes its words from a provided locale', async () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, {
          commandPalette: {
            placeholder: 'Find',
            hintOpen: 'go',
            noMatch: (search: string) => `No row has “${search}”`,
          },
        }),
      },
      slots: {
        default: () =>
          h(CCommandPalette, {
            options: CLUSTERS,
            show: true,
            hotkey: false,
          }),
      },
      attachTo: document.body,
    });

    await flushPromises();
    const element = wrapper.get('dialog');

    expect(element.attributes('aria-label')).toBe('Find');
    expect(element.get('input').attributes('placeholder')).toBe('Find');
    await element.get('input').setValue('tokyo');
    expect(element.text()).toContain('No row has “tokyo”');
    expect(element.get('.c-command-palette__foot').text()).toContain('go');
  });
});
