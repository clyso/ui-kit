import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { dialogs } from '../../../composables/dialogStore';
import { useDialog } from '../../../composables/useDialog';
import CDialog from '../CDialog.vue';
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

afterEach(() => {
  useDialog().closeAll();
  vi.useRealTimers();
});

// Each dialog's confirm handler, bound as `@confirm`: a test that needs its
// own passes `onConfirm` in its props.
const confirms = vi.fn();

function mountDialog(
  options: { props?: Record<string, unknown> } & Record<string, unknown>,
) {
  confirms.mockClear();

  return mount(CDialog, {
    ...options,
    props: { onConfirm: confirms, ...options.props },
  } as never);
}

function dialogElements(): HTMLDialogElement[] {
  return [...document.body.querySelectorAll('dialog')];
}

function buttons(): HTMLButtonElement[] {
  return [
    ...(dialogElements().at(-1)?.querySelectorAll('button') ?? []),
  ] as HTMLButtonElement[];
}

function button(text: string): HTMLButtonElement | undefined {
  return buttons().find((element) => element.textContent?.trim() === text);
}

async function settle(): Promise<void> {
  await flushPromises();
  await nextTick();
  await nextTick();
}

describe('CDialog', () => {
  it('asks with Cancel and the confirm button, the confirm button last', async () => {
    const wrapper = mountDialog({
      props: {
        show: true,
        title: 'Pause replication?',
        description: 'Backup falls behind.',
        confirmText: 'Pause',
      },
      attachTo: document.body,
    });

    await settle();

    const element = dialogElements()[0];

    expect(
      document.getElementById(element?.getAttribute('aria-labelledby') ?? '')
        ?.textContent,
    ).toContain('Pause replication?');
    expect(
      document.getElementById(element?.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toContain('Backup falls behind.');

    const actions = buttons().filter((b) => !b.getAttribute('aria-label'));

    expect(actions.map((b) => b.textContent?.trim())).toEqual([
      'Cancel',
      'Pause',
    ]);
    expect(button('Pause')?.hasAttribute('autofocus')).toBe(true);

    button('Pause')?.click();
    expect(confirms).toHaveBeenCalledTimes(1);

    button('Cancel')?.click();
    expect(wrapper.emitted('cancel')).toHaveLength(1);
    expect(wrapper.emitted('update:show')?.[0]).toEqual([false]);
  });

  it('gives its attributes to the dialog of its modal', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mountDialog({
      props: {
        show: true,
        title: 'Pause replication?',
        id: 'pause',
        class: 'wide',
        'data-test': 'pause',
      },
      attachTo: document.body,
    });
    await settle();
    const element = dialogElements()[0];

    expect(element?.id).toBe('pause');
    expect(element?.classList.contains('wide')).toBe(true);
    expect(element?.dataset.test).toBe('pause');
    // Vue's warning that a Teleport root drops them.
    expect(warn.mock.calls.join(' ')).not.toContain('Extraneous');
    warn.mockRestore();
  });

  it('gives Cancel the focus in a danger dialog, announced as an alert', async () => {
    mountDialog({
      props: { show: true, title: 'Delete bucket?', danger: true },
      attachTo: document.body,
    });

    await settle();

    expect(dialogElements()[0]?.getAttribute('role')).toBe('alertdialog');
    expect(button('Cancel')?.hasAttribute('autofocus')).toBe(true);
    expect(button('Confirm')?.hasAttribute('autofocus')).toBe(false);
  });

  it('has one button in an alert', async () => {
    mountDialog({
      props: { show: true, title: 'Replication paused', type: 'alert' },
      attachTo: document.body,
    });

    await settle();

    expect(button('Cancel')).toBeUndefined();
    expect(button('OK')).toBeDefined();
  });

  it('confirms on Enter outside a button, and cancels on Escape', async () => {
    const wrapper = mountDialog({
      props: { show: true, title: 'Pause replication?' },
      attachTo: document.body,
    });

    await settle();

    const element = dialogElements()[0]!;

    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(confirms).toHaveBeenCalledTimes(1);

    element.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(wrapper.emitted('cancel')).toHaveLength(1);
  });

  it('never confirms a danger dialog on Enter outside its buttons', async () => {
    mountDialog({
      props: { show: true, title: 'Delete the rule?', danger: true },
      attachTo: document.body,
    });

    await settle();

    dialogElements()[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(confirms).not.toHaveBeenCalled();
  });

  it('keeps the dialog while loading', async () => {
    const wrapper = mountDialog({
      props: { show: true, title: 'Pause replication?', loading: true },
      attachTo: document.body,
    });

    await settle();

    dialogElements()[0]!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(wrapper.emitted('cancel')).toBeUndefined();
    expect(button('Cancel')?.disabled).toBe(true);
  });

  it('waits for a promise from @confirm: spins, closes when it resolves, stays when it rejects', async () => {
    let outcome:
      { resolve: () => void; reject: (error: Error) => void } | undefined;
    const errorHandler = vi.fn();
    const wrapper = mountDialog({
      global: { config: { errorHandler } },
      props: {
        show: true,
        title: 'Pause replication?',
        confirmText: 'Pause',
        onConfirm: () =>
          new Promise<void>((resolve, reject) => {
            outcome = { resolve, reject };
          }),
      },
      attachTo: document.body,
    });

    await settle();
    button('Pause')?.click();
    await settle();
    expect(
      button('Pause')?.getAttribute('aria-busy') ?? button('Pause')?.disabled,
    ).toBeTruthy();

    // Rejected: open for another try, the error where the app's errors go.
    const failure = new Error('500 from the server');

    outcome!.reject(failure);
    await settle();
    expect(wrapper.emitted('update:show')).toBeUndefined();
    expect(errorHandler).toHaveBeenCalledWith(
      failure,
      expect.anything(),
      expect.any(String),
    );

    button('Pause')?.click();
    await settle();
    outcome!.resolve();
    await settle();
    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
    expect(wrapper.emitted('cancel')).toBeUndefined();
  });

  it('stays open with nothing reported when @confirm returns false, or a promise of false', async () => {
    let answer: unknown = false;
    const errorHandler = vi.fn();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const wrapper = mountDialog({
      global: { config: { errorHandler } },
      props: {
        show: true,
        title: 'Pause replication?',
        confirmText: 'Pause',
        onConfirm: () => answer,
      },
      attachTo: document.body,
    });

    await settle();
    button('Pause')?.click();
    await settle();
    expect(wrapper.emitted('update:show')).toBeUndefined();

    answer = Promise.resolve(false);
    button('Pause')?.click();
    await settle();
    expect(wrapper.emitted('update:show')).toBeUndefined();
    expect(button('Pause')?.getAttribute('aria-busy')).not.toBe('true');
    expect(errorHandler).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();

    // Anything but `false` goes through.
    answer = undefined;
    button('Pause')?.click();
    await settle();
    expect(wrapper.emitted('update:show')?.at(-1)).toEqual([false]);
    expect(wrapper.emitted('cancel')).toBeUndefined();
  });
});

describe('useDialog', () => {
  it('resolves true on confirm and false on cancel', async () => {
    const dialog = useDialog();

    const first = dialog.confirm({
      title: 'Pause replication?',
      confirmText: 'Pause',
    });

    await settle();
    button('Pause')?.click();
    expect(await first).toBe(true);

    await new Promise((done) => setTimeout(done, 200));
    await settle();

    const second = dialog.confirm('Resume replication?');

    await settle();
    button('Cancel')?.click();
    expect(await second).toBe(false);
  });

  it('shows one at a time, the next after the first is answered', async () => {
    vi.useFakeTimers();
    const dialog = useDialog();

    const first = dialog.confirm('First?');
    const second = dialog.alert({ title: 'Second', confirmText: 'Got it' });

    await settle();

    expect(dialogs).toHaveLength(2);
    expect(document.body.textContent).toContain('First?');
    expect(document.body.textContent).not.toContain('Second');

    button('Confirm')?.click();
    expect(await first).toBe(true);

    vi.advanceTimersByTime(500);
    await settle();

    expect(document.body.textContent).toContain('Second');
    button('Got it')?.click();
    await expect(second).resolves.toBeUndefined();
  });

  it('waits for an async onConfirm, and stays when it fails', async () => {
    let fail = true;
    const dialog = useDialog();
    const answer = dialog.confirm({
      title: 'Delete?',
      onConfirm: () =>
        fail ? Promise.reject(new Error('no')) : Promise.resolve(),
    });

    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    // Vue's development build warns of an error the app does not handle.
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await settle();
    button('Confirm')?.click();
    await settle();
    expect(dialogs).toHaveLength(1);
    expect(document.body.textContent).toContain('Delete?');
    // The refusal is reported, once: the region's own guard is no error.
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
    warning.mockRestore();

    fail = false;
    button('Confirm')?.click();
    expect(await answer).toBe(true);
  });

  it('keeps the next dialog when the first is closed from code during its onConfirm', async () => {
    let finish: () => void = () => {};
    const dialog = useDialog();
    const first = dialog.confirm({
      title: 'First?',
      onConfirm: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });

    await settle();
    button('Confirm')?.click();
    await settle();

    dialog.closeAll();
    expect(await first).toBe(false);

    const second = dialog.confirm('Second?');

    await settle();
    finish();
    await settle();

    expect(document.body.textContent).toContain('Second?');
    button('Confirm')?.click();
    expect(await second).toBe(true);
  });

  it('opens a dialog asked from a running onConfirm in front, then goes back', async () => {
    const dialog = useDialog();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    let inner: Promise<boolean> | undefined;
    const outer = dialog.confirm({
      title: 'Restart the gateway?',
      confirmText: 'Restart',
      onConfirm: async () => {
        inner = dialog.confirm({ title: 'Drain it first?', cancelText: 'No' });

        // Declined: the outer dialog stays, nothing reported.
        return (await inner) ? undefined : false;
      },
    });

    await settle();
    button('Restart')?.click();
    await settle();
    await settle();

    // Both on screen, the new one in front and answerable.
    expect(dialogElements().map((element) => element.textContent)).toEqual([
      expect.stringContaining('Restart the gateway?'),
      expect.stringContaining('Drain it first?'),
    ]);

    dialogElements()
      .at(-1)!
      .dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      );
    expect(await inner).toBe(false);
    await new Promise((done) => setTimeout(done, 200));
    await settle();

    // Refused: the outer one is back, not busy, and can be answered.
    expect(dialogs).toHaveLength(1);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
    button('Cancel')?.click();
    expect(await outer).toBe(false);
  });

  it('describes the dialog by a description given as markup', async () => {
    const dialog = useDialog();

    void dialog.confirm({
      title: 'Delete rule?',
      description: () => h('p', ['Objects in ', h('b', 'Invoices'), ' stay.']),
    });
    await settle();
    await settle();

    const element = dialogElements().at(-1);

    expect(
      document.getElementById(element?.getAttribute('aria-describedby') ?? '')
        ?.textContent,
    ).toContain('Objects in Invoices stay.');
  });

  it('draws its host once, at the end of the body', async () => {
    const dialog = useDialog();

    void dialog.confirm('One?');
    await settle();
    dialog.closeAll();
    void dialog.confirm('Two?');
    await settle();

    expect(document.querySelectorAll('.c-dialog-host')).toHaveLength(1);
  });
});

describe('CDialog confirmName', () => {
  async function opened(props: Record<string, unknown> = {}) {
    const wrapper = mountDialog({
      props: {
        show: true,
        title: 'Delete bucket archive',
        danger: true,
        confirmName: 'archive',
        confirmText: 'Delete',
        ...props,
      },
      attachTo: document.body,
    });

    await settle();

    return wrapper;
  }

  async function type(value: string): Promise<void> {
    const input = dialogElements().at(-1)!.querySelector('input')!;

    input.value = value;
    input.dispatchEvent(new Event('input'));
    await nextTick();
  }

  it('holds the action until the name is typed, spaces around it ignored', async () => {
    await opened();

    expect(button('Delete')!.disabled).toBe(true);

    await type('archiv');
    expect(button('Delete')!.disabled).toBe(true);

    await type('  archive ');
    expect(button('Delete')!.disabled).toBe(false);
  });

  it('confirms on the button and on Enter, only when the name matches', async () => {
    await opened();
    const form = dialogElements().at(-1)!.querySelector('form')!;

    form.dispatchEvent(new Event('submit'));
    expect(confirms).not.toHaveBeenCalled();

    await type('archive');
    button('Delete')!.click();
    form.dispatchEvent(new Event('submit'));

    expect(confirms).toHaveBeenCalledTimes(2);
  });

  it('puts the cursor in the name field and starts empty on each opening', async () => {
    const wrapper = await opened();
    const input = () => dialogElements().at(-1)!.querySelector('input')!;

    await vi.waitFor(() => expect(document.activeElement).toBe(input()));

    await type('archive');
    await wrapper.setProps({ show: false });
    await wrapper.setProps({ show: true });
    await settle();

    expect(input().value).toBe('');
  });

  it('scrolls the name field into view once the message has laid itself out', async () => {
    const scrolled: Element[] = [];
    const original = Element.prototype.scrollIntoView;

    Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
      scrolled.push(this);
    };

    try {
      await opened();

      const input = dialogElements().at(-1)!.querySelector('input')!;

      // A few frames, however busy the machine running the test.
      await vi.waitFor(() => expect(scrolled).toContain(input));
      expect(document.activeElement).toBe(input);
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });

  it('confirms nothing while loading', async () => {
    await opened({ loading: true });

    await type('archive');
    dialogElements()
      .at(-1)!
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));

    expect(confirms).not.toHaveBeenCalled();
  });

  it('asks for the name from code too', async () => {
    const answer = useDialog().confirm({
      title: 'Delete bucket archive',
      danger: true,
      confirmName: 'archive',
      confirmText: 'Delete',
    });

    await settle();
    expect(button('Delete')!.disabled).toBe(true);

    await type('archive');
    button('Delete')!.click();

    await expect(answer).resolves.toBe(true);
  });
});

describe('CDialog locale', () => {
  it('writes its buttons and name field in the provided locale’s words', async () => {
    const words = extendLocale(en, {
      common: { cancel: 'Back' },
      dialog: { confirm: 'Go ahead', confirmName: 'Enter the name' },
    });

    mount(
      () =>
        h(CConfigProvider, { locale: words }, () =>
          h(CDialog, {
            show: true,
            title: 'Delete bucket?',
            confirmName: 'logs',
          }),
        ),
      { attachTo: document.body },
    );
    await settle();

    expect(button('Back')).toBeDefined();
    expect(button('Go ahead')).toBeDefined();
    expect(dialogElements().at(-1)?.textContent).toContain('Enter the name');
  });
});
