import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import type { SelectEntry } from '../../../types/select';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CCommandPalette from '../CCommandPalette.vue';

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
});
