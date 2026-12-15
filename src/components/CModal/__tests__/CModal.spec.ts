import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick, onMounted } from 'vue';
import { useOverlayTarget } from '../../../composables/useOverlayLayer';
import CAlert from '../../CAlert/CAlert.vue';
import CButton from '../../CButton/CButton.vue';
import CModal from '../CModal.vue';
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
});

function dialog(): HTMLDialogElement | null {
  return document.body.querySelector('dialog');
}

async function opened(props: Record<string, unknown> = {}, slots = {}) {
  const wrapper = mount(CModal, {
    props: { show: true, title: 'Pause replication?', ...props },
    slots,
    attachTo: document.body,
  });

  await nextTick();
  await nextTick();

  return wrapper;
}

describe('CModal', () => {
  it('opens as a modal dialog named by its title', async () => {
    await opened({ description: 'Backup falls behind.' });
    const element = dialog();

    expect(element?.hasAttribute('open')).toBe(true);
    expect(element?.getAttribute('role')).toBeNull();
    expect(
      document.getElementById(element?.getAttribute('aria-labelledby') ?? '')
        ?.textContent,
    ).toContain('Pause replication?');
    expect(
      document.getElementById(element?.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toContain('Backup falls behind.');
  });

  it('gives its attributes to the dialog, whose id the lists inside follow', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const onClick = vi.fn();
    // What a select's list inside would be teleported to.
    const Floating = defineComponent({
      setup() {
        const target = useOverlayTarget();

        return () => h('p', { class: 'floating', 'data-to': target.value });
      },
    });
    const wrapper = await opened(
      {
        id: 'pause',
        class: 'wide',
        style: '--modal-pad: 0',
        'data-test': 'pause',
        'aria-label': 'Pause',
        onClick,
      },
      { default: () => h(Floating) },
    );
    const element = dialog();

    expect(element?.id).toBe('pause');
    expect(element?.className).toBe('c-modal wide');
    expect(element?.style.getPropertyValue('--modal-pad')).toBe('0');
    expect(element?.dataset.test).toBe('pause');
    expect(element?.getAttribute('aria-label')).toBe('Pause');
    expect(
      document.body.querySelector('.floating')?.getAttribute('data-to'),
    ).toBe('#pause');
    // A click outside still closes it, and the app hears the click.
    element?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    element?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(wrapper.emitted('update:show')).toEqual([[false]]);
    // Vue's warning that a Teleport root drops them.
    expect(warn.mock.calls.join(' ')).not.toContain('Extraneous');
    warn.mockRestore();
  });

  it('is not drawn while closed', () => {
    mount(CModal, { props: { show: false }, attachTo: document.body });

    expect(dialog()).toBeNull();
  });

  it.each([
    [
      'Esc',
      () => dialog()?.dispatchEvent(new Event('cancel', { cancelable: true })),
    ],
    [
      'a click outside',
      () => {
        dialog()?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        dialog()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      },
    ],
    [
      'the close button',
      () =>
        (document.body.querySelector('.c-modal__close') as HTMLElement).click(),
    ],
  ])('closes on %s', async (_, act) => {
    const wrapper = await opened();

    act();

    expect(wrapper.emitted('update:show')).toEqual([[false]]);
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

  it('focuses an autofocus control of the body, as showModal() would', async () => {
    await opened(
      {},
      { default: () => h('input', { autofocus: true, class: 'own' }) },
    );
    await nextTick();

    expect(document.activeElement).toBe(document.body.querySelector('.own'));
  });

  it('ignores a click inside the panel', async () => {
    const wrapper = await opened({}, { default: '<p>Body</p>' });

    (document.body.querySelector('.c-modal__body p') as HTMLElement).click();

    expect(wrapper.emitted('update:show')).toBeUndefined();
  });

  it('stays open while persistent', async () => {
    const wrapper = await opened({ persistent: true });
    const cancel = new Event('cancel', { cancelable: true });

    dialog()?.dispatchEvent(cancel);
    dialog()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(cancel.defaultPrevented).toBe(true);
    expect(wrapper.emitted('update:show')).toBeUndefined();
    expect(
      (document.body.querySelector('.c-modal__close') as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it('is an alert dialog with a warning sign when it deletes', async () => {
    await opened({ danger: true });

    expect(dialog()?.getAttribute('role')).toBe('alertdialog');
    expect(document.body.querySelector('.c-modal__icon')).not.toBeNull();
  });

  it('puts the actions in the footer and unmounts when closed', async () => {
    vi.useFakeTimers();
    const wrapper = await opened(
      {},
      { footer: '<button>Cancel</button><button>Pause</button>' },
    );

    expect(
      document.body.querySelectorAll('.c-modal__footer button'),
    ).toHaveLength(2);

    await wrapper.setProps({ show: false });
    await vi.runAllTimersAsync();

    expect(dialog()).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
    vi.useRealTimers();
  });

  it('keeps Esc from the browser, so a persistent dialog stays open', async () => {
    const wrapper = await opened({ persistent: true });
    const esc = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });

    dialog()?.dispatchEvent(esc);

    expect(esc.defaultPrevented).toBe(true);
    expect(wrapper.emitted('update:show')).toBeUndefined();
  });

  it('stays open when a drag from inside ends outside', async () => {
    const wrapper = await opened({}, { default: '<p>Body</p>' });

    document.body
      .querySelector('.c-modal__body p')
      ?.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    dialog()?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(wrapper.emitted('update:show')).toBeUndefined();
  });

  it('follows the browser when it closes the dialog anyway', async () => {
    const wrapper = await opened();

    dialog()?.dispatchEvent(new Event('close'));

    expect(wrapper.emitted('update:show')).toEqual([[false]]);
  });

  it('keeps the colour of an alert it is declared in from its buttons', async () => {
    mount(CAlert, {
      props: { color: 'error', title: 'Replication stopped' },
      slots: {
        actions: () =>
          h(
            CModal,
            { show: true, title: 'Details' },
            {
              default: () => 'The gateway did not answer.',
              footer: () => h(CButton, { variant: 'ghost' }, () => 'Retry'),
            },
          ),
      },
      attachTo: document.body,
    });
    await nextTick();
    await nextTick();
    const buttons = [...(dialog()?.querySelectorAll('.c-button') ?? [])];

    expect(buttons).toHaveLength(2);
    expect(
      buttons.filter((button) => /c-button--color-/.test(button.className)),
    ).toEqual([]);
  });
});

describe('CModal locale', () => {
  it('names its close button with the provided locale’s word', async () => {
    const words = extendLocale(en, { common: { close: 'Shut' } });

    mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CModal, { show: true, title: 'Pause replication?' }),
        ),
      { attachTo: document.body },
    );
    await nextTick();
    await nextTick();

    expect(dialog()?.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Shut',
    );
  });
});
