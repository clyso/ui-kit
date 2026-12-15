import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CPopconfirm from '../CPopconfirm.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

enableAutoUnmount(afterEach);

function panel(): HTMLElement | null {
  return document.body.querySelector('[role="dialog"]');
}

function button(text: string): HTMLButtonElement {
  return [...(panel()?.querySelectorAll('button') ?? [])].find(
    (b) => b.textContent?.trim() === text,
  ) as HTMLButtonElement;
}

async function settle() {
  await nextTick();
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve));
}

function mountConfirm(
  props: Record<string, unknown> = {},
  trigger = '<button>Delete</button>',
) {
  return mount(CPopconfirm, {
    props: { title: 'Delete ca.pem?', confirmText: 'Delete', ...props },
    slots: { default: trigger },
    attachTo: document.body,
  });
}

describe('CPopconfirm', () => {
  it('asks the question at the trigger', async () => {
    const wrapper = mountConfirm({ description: 'Gateways stop trusting it.' });

    await wrapper.get('button').trigger('click');
    await settle();

    expect(panel()?.getAttribute('aria-label')).toBe('Delete ca.pem?');
    expect(panel()?.textContent).toContain('Gateways stop trusting it.');
    expect(
      document.getElementById(panel()!.getAttribute('aria-describedby')!)
        ?.textContent,
    ).toContain('Gateways stop trusting it.');
  });

  it('draws an icon only when given: the named one, or a slot', async () => {
    const plain = mountConfirm();

    await plain.get('button').trigger('click');
    await settle();
    expect(panel()?.querySelector('.c-popconfirm__icon')).toBeNull();
    plain.unmount();

    const named = mountConfirm({ icon: 'info' });

    await named.get('button').trigger('click');
    await settle();
    const svg = panel()?.querySelector<SVGElement>('svg.c-popconfirm__icon');

    expect(svg).not.toBeNull();
    named.unmount();

    const slotted = mount(CPopconfirm, {
      props: { title: 'Delete ca.pem?' },
      slots: {
        default: '<button>Delete</button>',
        icon: () => h('b', { class: 'art' }, '!'),
      },
      attachTo: document.body,
    });

    await slotted.get('button').trigger('click');
    await settle();
    expect(panel()?.querySelector('.c-popconfirm__icon .art')).not.toBeNull();
    expect(panel()?.querySelector('svg.c-popconfirm__icon')).toBeNull();
  });

  it('confirms and closes, or cancels', async () => {
    const onConfirm = vi.fn();
    const wrapper = mountConfirm({ onConfirm });

    await wrapper.get('button').trigger('click');
    await settle();
    button('Delete').click();
    await settle();

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(panel()).toBeNull();
    expect(wrapper.emitted('cancel')).toBeUndefined();

    await wrapper.get('button').trigger('click');
    await settle();
    button('Cancel').click();
    await settle();

    expect(panel()).toBeNull();
    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });

  it('opens and closes through v-model:show, and reports what it does', async () => {
    const wrapper = mountConfirm({ show: true });

    await settle();
    expect(panel()).not.toBeNull();

    await wrapper.setProps({ show: false });
    await settle();
    expect(panel()).toBeNull();

    await wrapper.setProps({ show: true });
    await settle();
    button('Cancel').click();
    await settle();
    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
  });

  it('waits for a confirm that returns a promise, and stays on failure', async () => {
    let fail: (reason: Error) => void = () => undefined;
    const onConfirm = () =>
      new Promise((_, reject) => {
        fail = reject;
      });
    const wrapper = mountConfirm({ onConfirm });

    await wrapper.get('button').trigger('click');
    await settle();
    button('Delete').click();
    await settle();

    expect(button('Delete').getAttribute('aria-busy')).toBe('true');
    expect(button('Cancel').disabled).toBe(true);

    // No errorHandler in the app: the error goes to the console (with
    // Vue's development warning).
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const failure = new Error('Server said no');

    fail(failure);
    await settle();

    expect(panel()).not.toBeNull();
    expect(error).toHaveBeenCalledWith(failure);
    error.mockRestore();
    warning.mockRestore();
    expect(button('Delete').getAttribute('aria-busy')).not.toBe('true');
  });

  it('stays open with nothing reported when confirm returns false, or a promise of false', async () => {
    let answer: unknown = false;
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const wrapper = mountConfirm({ onConfirm: () => answer });

    await wrapper.get('button').trigger('click');
    await settle();
    button('Delete').click();
    await settle();
    expect(panel()).not.toBeNull();

    answer = Promise.resolve(false);
    button('Delete').click();
    await settle();
    expect(panel()).not.toBeNull();
    expect(button('Delete').getAttribute('aria-busy')).not.toBe('true');
    expect(wrapper.emitted('cancel')).toBeUndefined();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();

    // Anything but `false` goes through.
    answer = undefined;
    button('Delete').click();
    await settle();
    expect(panel()).toBeNull();
    expect(wrapper.emitted('cancel')).toBeUndefined();
  });

  it('puts the focus on Cancel for a danger question, its confirm button red', async () => {
    const wrapper = mountConfirm({ danger: true });

    await wrapper.get('button').trigger('click');
    await settle();

    expect(document.activeElement?.textContent?.trim()).toBe('Cancel');
    expect(button('Delete').classList).toContain('c-button--danger');
  });

  it('keeps the focus on the verb and the button primary without danger', async () => {
    const wrapper = mountConfirm();

    await wrapper.get('button').trigger('click');
    await settle();

    expect(document.activeElement?.textContent?.trim()).toBe('Delete');
    expect(button('Delete').classList).toContain('c-button--primary');
  });

  it('lets the trigger act on its own while disabled', async () => {
    const onClick = vi.fn();
    const wrapper = mount(CPopconfirm, {
      props: { title: 'Delete?', disabled: true },
      slots: { default: () => h('button', { onClick }, 'Delete') },
      attachTo: document.body,
    });

    await wrapper.get('button').trigger('click');
    await settle();

    expect(onClick).toHaveBeenCalledOnce();
    expect(panel()).toBeNull();
    expect(wrapper.get('button').attributes('aria-haspopup')).toBeUndefined();
  });

  it('gives the focus back after a confirm, even after a touch outside while it ran', async () => {
    let done: () => void = () => undefined;
    const wrapper = mountConfirm({
      onConfirm: () =>
        new Promise<void>((resolve) => {
          done = resolve;
        }),
    });

    await wrapper.get('button').trigger('click');
    await settle();
    button('Delete').focus();
    button('Delete').click();
    await settle();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();
    expect(panel()).not.toBeNull();

    done();
    await settle();

    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(wrapper.get('button').element);
  });
});

describe('CPopconfirm locale', () => {
  it('writes its buttons in the provided locale’s words', async () => {
    const words = extendLocale(en, {
      common: { cancel: 'Back' },
      popconfirm: { confirm: 'Go ahead' },
    });
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(
            CPopconfirm,
            { title: 'Delete ca.pem?' },
            { default: () => h('button', 'Delete') },
          ),
        ),
      { attachTo: document.body },
    );

    await wrapper.get('button').trigger('click');
    await settle();

    expect(button('Back')).toBeDefined();
    expect(button('Go ahead')).toBeDefined();
  });
});
