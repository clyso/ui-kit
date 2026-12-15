import { mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CShortcutOverlay from '../CShortcutOverlay.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const GROUPS = [
  {
    label: 'Global',
    children: [
      { label: 'Open command palette', keys: 'mod+k' },
      { label: 'Show shortcuts', keys: '?' },
    ],
  },
  { label: 'Navigate', children: [{ label: 'Clusters', keys: 'g c' }] },
];

function press(key: string, target: EventTarget = document.body, init = {}) {
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
}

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
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('CShortcutOverlay', () => {
  it('gives its attributes to the dialog of its modal', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CShortcutOverlay, {
      props: {
        groups: GROUPS,
        show: true,
        id: 'shortcuts',
        'data-test': 'shortcuts',
      },
      attachTo: document.body,
    });

    await nextTick();
    await nextTick();
    const element = document.body.querySelector('dialog');

    expect(element?.id).toBe('shortcuts');
    expect(element?.dataset.test).toBe('shortcuts');
    // Vue's warning that a Teleport root drops them.
    expect(warn.mock.calls.join(' ')).not.toContain('Extraneous');
    warn.mockRestore();
    wrapper.unmount();
  });

  it('opens on ? from the page', async () => {
    const wrapper = mount(CShortcutOverlay, {
      props: { groups: GROUPS },
      attachTo: document.body,
    });

    press('?');
    await nextTick();
    expect(wrapper.emitted('update:show')).toEqual([[true]]);
    wrapper.unmount();
  });

  it('leaves ? to a text field, a modifier and hotkey off', async () => {
    const wrapper = mount(CShortcutOverlay, {
      props: { groups: GROUPS },
      attachTo: document.body,
    });
    const input = document.createElement('input');

    document.body.append(input);
    press('?', input);
    press('?', document.body, { ctrlKey: true });
    await wrapper.setProps({ hotkey: false });
    press('?');
    await nextTick();
    expect(wrapper.emitted('update:show')).toBeUndefined();
    wrapper.unmount();
  });

  it('lists the groups, their keys and the count', async () => {
    const wrapper = mount(CShortcutOverlay, {
      props: {
        groups: GROUPS,
        show: true,
        note: 'Sequences time out after 1.2 s',
        countText: (n: number) => `${n} keys`,
      },
      attachTo: document.body,
    });

    await nextTick();
    const text = document.body.textContent ?? '';

    expect(
      [...document.querySelectorAll('.c-shortcuts__group-title')].map(
        (e) => e.textContent,
      ),
    ).toEqual(['Global', 'Navigate']);
    expect(document.querySelectorAll('.c-shortcuts__row')).toHaveLength(3);
    expect(document.querySelectorAll('.c-kbd').length).toBeGreaterThanOrEqual(
      3,
    );
    expect(text).toContain('3 keys');
    expect(text).toContain('Sequences time out after 1.2 s');
    wrapper.unmount();
  });

  it('leaves ? to editable things, inside a web component too', async () => {
    const wrapper = mount(CShortcutOverlay, {
      props: { groups: GROUPS },
      attachTo: document.body,
    });
    const host = document.createElement('div');
    const shadowInput = document.createElement('input');
    const editable = document.createElement('div');
    const search = document.createElement('div');

    host.attachShadow({ mode: 'open' }).append(shadowInput);
    editable.contentEditable = 'true';
    Object.defineProperty(editable, 'isContentEditable', { value: true });
    search.setAttribute('role', 'searchbox');
    document.body.append(host, editable, search);

    shadowInput.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: '?',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    press('?', editable);
    press('?', search);
    await nextTick();
    expect(wrapper.emitted('update:show')).toBeUndefined();
    wrapper.unmount();
  });

  it('waits while a popover or a menu is open', async () => {
    const wrapper = mount(CShortcutOverlay, {
      props: { groups: GROUPS },
      attachTo: document.body,
    });
    const panel = document.createElement('div');

    panel.className = 'c-popover';
    document.body.append(panel);
    press('?');
    await nextTick();
    expect(wrapper.emitted('update:show')).toBeUndefined();
    wrapper.unmount();
  });

  it('says the word between steps in the app’s language', async () => {
    const wrapper = mount(CShortcutOverlay, {
      props: { groups: GROUPS, show: true, thenText: 'dann' },
      attachTo: document.body,
    });

    await nextTick();
    expect(document.querySelector('.c-kbd__then')?.textContent).toBe('dann');
    wrapper.unmount();
  });
});

describe('isPageHeld', () => {
  it('lets a dialog that is fading out go', async () => {
    const { isPageHeld } = await import('../../../helpers/overlay');
    const dialog = document.createElement('dialog');

    dialog.setAttribute('open', '');
    dialog.className = 'c-modal c-modal--leaving';
    document.body.append(dialog);
    expect(isPageHeld()).toBe(false);
    dialog.classList.remove('c-modal--leaving');
    expect(isPageHeld()).toBe(true);
    dialog.remove();
  });
});

describe('CShortcutOverlay in a kept page', () => {
  it('stops answering ? while its page is away', async () => {
    const { defineComponent, KeepAlive, ref } = await import('vue');
    const page = ref<'a' | 'b'>('a');
    const shown: string[] = [];
    const A = defineComponent({
      setup: () => () =>
        h(CShortcutOverlay, {
          groups: GROUPS,
          'onUpdate:show': () => shown.push('a'),
        }),
    });
    const B = defineComponent({ setup: () => () => h('p', 'b') });
    const wrapper = mount(
      defineComponent({
        setup: () => () => h(KeepAlive, null, [h(page.value === 'a' ? A : B)]),
      }),
      { attachTo: document.body },
    );

    page.value = 'b';
    await nextTick();
    press('?');
    expect(shown).toEqual([]);
    page.value = 'a';
    await nextTick();
    press('?');
    expect(shown).toEqual(['a']);
    wrapper.unmount();
  });
});

describe('CShortcutOverlay locale', () => {
  it('writes its heading and count in the provided locale’s words', async () => {
    const words = extendLocale(en, {
      shortcutOverlay: {
        title: 'Keys',
        count: (shown: string) => `${shown} keys in all`,
      },
    });
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CShortcutOverlay, { groups: GROUPS, show: true }),
        ),
      { attachTo: document.body },
    );

    await nextTick();
    await nextTick();

    const dialog = document.body.querySelector('dialog');

    expect(dialog?.textContent).toContain('Keys');
    expect(dialog?.textContent).toContain('3 keys in all');
    wrapper.unmount();
  });
});
