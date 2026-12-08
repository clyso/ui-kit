import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  defineComponent,
  h,
  KeepAlive,
  nextTick,
  ref,
  Teleport,
  toHandlers,
  type PropType,
  type Ref,
  type VNode,
} from 'vue';
import { useModalDialog } from '../useModalDialog';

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
  vi.useRealTimers();
});

function dialog(): HTMLDialogElement | null {
  return document.body.querySelector('dialog');
}

// The least a dialog needs: the element, bound as the composable says,
// and what the test puts in its body.
async function opened(
  options: {
    persistent?: boolean;
    focusSelf?: boolean;
    style?: string;
    body?: () => VNode;
  } = {},
) {
  const show = ref(true);
  const Host = defineComponent({
    setup() {
      const modal = useModalDialog({
        show,
        persistent: () => !!options.persistent,
        leaveVar: '--test-leave-ms',
        focusSelf: options.focusSelf,
      });

      return () =>
        modal.rendered.value
          ? h(
              'dialog',
              {
                id: modal.dialogId.value,
                ref: modal.dialog,
                tabindex: options.focusSelf ? -1 : undefined,
                style: options.style,
                class: { leaving: modal.leaving.value },
                ...toHandlers(modal.events),
              },
              modal.bodyShown.value ? options.body?.() : undefined,
            )
          : null;
    },
  });
  const wrapper = mount(Host, { attachTo: document.body });

  await nextTick();
  await nextTick();

  return { show, wrapper };
}

describe('useModalDialog', () => {
  it('holds the page still while open, and lets go once it has left', async () => {
    vi.useFakeTimers();
    const { show } = await opened();

    expect(document.documentElement.style.overflow).toBe('hidden');

    show.value = false;
    await vi.runAllTimersAsync();

    expect(dialog()).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('stays drawn as long as its leave property says', async () => {
    vi.useFakeTimers();
    const { show } = await opened({ style: '--test-leave-ms: 120' });

    show.value = false;
    await nextTick();
    await vi.advanceTimersByTimeAsync(100);

    expect(dialog()?.classList.contains('leaving')).toBe(true);

    await vi.advanceTimersByTimeAsync(30);

    expect(dialog()).toBeNull();
  });

  it('stays open when opened again while it leaves', async () => {
    vi.useFakeTimers();
    const { show } = await opened({ style: '--test-leave-ms: 120' });

    show.value = false;
    await nextTick();
    show.value = true;
    await nextTick();
    await vi.runAllTimersAsync();

    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(dialog()?.classList.contains('leaving')).toBe(false);
  });

  it('comes straight back when the browser closes it while persistent', async () => {
    const { show } = await opened({ persistent: true });

    dialog()?.close();
    dialog()?.dispatchEvent(new Event('close'));

    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(show.value).toBe(true);
  });

  it('leaves an Esc alone that something inside took, or one that composes text', async () => {
    const { show } = await opened({
      // A list inside closes on Esc and keeps it.
      body: () =>
        h('input', { onKeydown: (event: Event) => event.preventDefault() }),
    });
    const esc = (init: KeyboardEventInit) =>
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        ...init,
      });

    dialog()?.querySelector('input')?.dispatchEvent(esc({}));
    dialog()?.dispatchEvent(esc({ isComposing: true }));

    expect(show.value).toBe(true);
  });

  it('focuses the dialog itself, when asked, if nothing inside can take it', async () => {
    await opened({ focusSelf: true });

    expect(document.activeElement).toBe(dialog());
  });

  it('leaves the focus where showModal() put it when not asked', async () => {
    await opened();

    expect(document.activeElement).not.toBe(dialog());
  });

  it('closes the dialog and lets go of the page when unmounted open', async () => {
    const close = vi.spyOn(HTMLDialogElement.prototype, 'close');
    const { wrapper } = await opened();

    wrapper.unmount();

    expect(close).toHaveBeenCalled();
    expect(document.documentElement.style.overflow).toBe('');
    close.mockRestore();
  });

  it('leaves with a page kept by KeepAlive, and is open again when it is back', async () => {
    const show = ref(true);
    const page = ref<'kept' | 'other'>('kept');
    const Kept = defineComponent({
      name: 'KeptPage',
      setup() {
        const modal = useModalDialog({
          show,
          persistent: () => false,
          leaveVar: '--test-leave-ms',
        });

        // Teleported, as a modal is: it stays where it went when the page
        // is put away.
        return () =>
          h(Teleport, { to: 'body' }, [
            modal.rendered.value
              ? h('dialog', { ref: modal.dialog, ...toHandlers(modal.events) })
              : null,
          ]);
      },
    });
    const Other = defineComponent({
      name: 'OtherPage',
      render: () => h('p'),
    });

    mount(
      defineComponent({
        setup: () => () =>
          h(KeepAlive, null, [page.value === 'kept' ? h(Kept) : h(Other)]),
      }),
      { attachTo: document.body },
    );
    await nextTick();
    await nextTick();

    expect(dialog()?.hasAttribute('open')).toBe(true);

    page.value = 'other';
    await nextTick();
    await nextTick();

    // The next page is not held under a dialog it cannot see.
    expect(document.querySelector('dialog[open]')).toBeNull();
    expect(document.documentElement.style.overflow).toBe('');
    expect(show.value).toBe(true);

    page.value = 'kept';
    await nextTick();
    await nextTick();
    await nextTick();

    expect(dialog()?.hasAttribute('open')).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
  });
});

// A dialog drawn by the composable, its body from the default slot: one
// inside another's body is drawn in that one's dialog, as a teleported
// modal is.
const TestDialog = defineComponent({
  props: {
    model: { type: Object as PropType<Ref<boolean>>, required: true },
  },
  setup(props, { slots }) {
    const modal = useModalDialog({
      show: props.model,
      persistent: () => false,
      leaveVar: '--test-leave-ms',
    });

    return () =>
      modal.rendered.value
        ? h(
            'dialog',
            { ref: modal.dialog, ...toHandlers(modal.events) },
            modal.bodyShown.value ? slots.default?.() : undefined,
          )
        : null;
  },
});

function button(id: string): HTMLElement {
  return document.getElementById(id) as HTMLElement;
}

async function openFrom(trigger: string, model: Ref<boolean>, inside: string) {
  button(trigger).focus();
  model.value = true;
  await vi.runAllTimersAsync();
  button(inside).focus();
}

describe('useModalDialog: where the focus goes back', () => {
  it('to the first trigger when a dialog closes with one opened from it', async () => {
    vi.useFakeTimers();
    const outer = ref(false);
    const inner = ref(false);

    mount(
      defineComponent({
        setup: () => () => [
          h('button', { id: 'outer-trigger' }),
          h(TestDialog, { model: outer }, () => [
            h('button', { id: 'inner-trigger' }),
            h(TestDialog, { model: inner }, () => h('button', { id: 'in' })),
          ]),
        ],
      }),
      { attachTo: document.body },
    );

    await openFrom('outer-trigger', outer, 'inner-trigger');
    await openFrom('inner-trigger', inner, 'in');
    outer.value = false;
    await vi.runAllTimersAsync();

    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(button('outer-trigger'));
  });

  it('to the lower dialog’s trigger when it closed under the top one', async () => {
    vi.useFakeTimers();
    const lower = ref(false);
    const top = ref(false);

    mount(
      defineComponent({
        setup: () => () => [
          h('button', { id: 'lower-trigger' }),
          h(TestDialog, { model: lower }, () =>
            h('button', { id: 'top-trigger' }),
          ),
          h(TestDialog, { model: top }, () => h('button', { id: 'in' })),
        ],
      }),
      { attachTo: document.body },
    );

    await openFrom('lower-trigger', lower, 'top-trigger');
    await openFrom('top-trigger', top, 'in');
    lower.value = false;
    await vi.runAllTimersAsync();

    expect(document.activeElement).toBe(button('in'));

    top.value = false;
    await vi.runAllTimersAsync();

    expect(document.activeElement).toBe(button('lower-trigger'));
  });
});
