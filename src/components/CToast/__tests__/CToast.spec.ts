import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import { toastDialog, toasts } from '../../../composables/toastStore';
import { configureToasts, useToast } from '../../../composables/useToast';
import type { ToastPlacement } from '../../../types/toast';
import CIcon from '../../CIcon/CIcon.vue';
import CLayout from '../../CLayout/CLayout.vue';
import CToast from '../CToast.vue';
import CToastRegion from '../CToastRegion.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'performance'] });
});

afterEach(() => {
  useToast().closeAll();
  vi.useRealTimers();
});

describe('CToast', () => {
  it('closes after 8 s, and waits while pointed at', async () => {
    const wrapper = mount(CToast, {
      props: { color: 'success', title: 'Bucket deleted' },
    });

    vi.advanceTimersByTime(4000);
    await wrapper.trigger('pointerenter');
    vi.advanceTimersByTime(10000);
    expect(wrapper.emitted('close')).toBeUndefined();

    await wrapper.trigger('pointerleave');
    vi.advanceTimersByTime(4100);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('stays paused while focus is inside, whatever the pointer does', async () => {
    const wrapper = mount(CToast, {
      props: { color: 'success', title: 'Saved' },
      attachTo: document.body,
    });

    await wrapper.trigger('pointerenter');
    await wrapper.trigger('focusin');
    await wrapper.trigger('pointerleave');
    vi.advanceTimersByTime(20000);
    expect(wrapper.emitted('close')).toBeUndefined();
    wrapper.unmount();
  });

  it('keeps an error, one with actions and a working one', () => {
    const cases = [
      { color: 'error', title: 'Failed' },
      { color: 'info', title: 'Quota', actions: [{ label: 'Raise' }] },
      { color: 'info', title: 'Saving', loading: true },
    ] satisfies Record<string, unknown>[];

    for (const props of cases) {
      const wrapper = mount(CToast, { props: props as never });

      vi.advanceTimersByTime(60000);
      expect(wrapper.emitted('close')).toBeUndefined();
      expect(wrapper.find('.c-toast__timer').exists()).toBe(false);
    }
  });

  it('draws the work’s progress along its foot, and keeps it open', () => {
    const wrapper = mount(CToast, {
      props: { color: 'info', title: 'Uploading', percentage: 30 },
    });

    vi.advanceTimersByTime(60000);
    expect(wrapper.emitted('close')).toBeUndefined();
    const bar = wrapper.find('[role="progressbar"]');

    expect(bar.attributes('aria-valuenow')).toBe('30');
    expect(bar.attributes('aria-label')).toBe('Uploading');
    expect(wrapper.find('.c-progress__label').exists()).toBe(false);
    expect(wrapper.find('.c-toast__timer').exists()).toBe(false);
  });

  it('draws its time left as a bar a screen reader skips', () => {
    const wrapper = mount(CToast, {
      props: { color: 'success', title: 'Saved' },
    });

    expect(
      wrapper
        .find('.c-toast__timer [role="progressbar"]')
        .attributes('aria-hidden'),
    ).toBe('true');
  });

  it('announces an error as an alert; the stack reads out the rest', () => {
    expect(
      mount(CToast, { props: { color: 'error', title: 'x' } }).attributes(
        'role',
      ),
    ).toBe('alert');
    expect(
      mount(CToast, { props: { color: 'success', title: 'x' } }).attributes(
        'role',
      ),
    ).toBeUndefined();
  });

  it('makes the last action the main one, and closes on any', async () => {
    const retry = vi.fn();
    const wrapper = mount(CToast, {
      props: {
        color: 'error',
        title: 'Failed',
        actions: [{ label: 'Dismiss' }, { label: 'Retry', onClick: retry }],
      },
    });
    const buttons = wrapper.findAll('.c-toast__actions button');

    expect(buttons[1]?.classes().join(' ')).toContain('secondary');
    await buttons[1]?.trigger('click');
    expect(retry).toHaveBeenCalledOnce();
    expect(wrapper.emitted('close')).toHaveLength(1);
  });
});

describe('useToast', () => {
  it('lets an error stay when newer short toasts overflow the stack', () => {
    const toast = useToast();

    toast.error('Couldn’t reach the endpoint');

    for (let i = 1; i <= 6; i += 1) {
      toast.success(`Saved ${i}`);
    }

    expect(toasts).toHaveLength(5);
    expect(toasts.map((entry) => entry.title)).toContain(
      'Couldn’t reach the endpoint',
    );
  });

  it('stacks the newest on top, five at most, and calls onClose', async () => {
    const toast = useToast();
    const onClose = vi.fn();

    toast.info({ title: 'First', onClose });

    for (let index = 2; index <= 6; index++) {
      toast.info(`Toast ${index}`);
    }
    await nextTick();

    expect(toasts.map((entry) => entry.title)).toEqual([
      'Toast 6',
      'Toast 5',
      'Toast 4',
      'Toast 3',
      'Toast 2',
    ]);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('starts its time again when changed', async () => {
    const wrapper = mount(CToast, {
      props: { color: 'info', title: 'Uploading 3 of 10' },
    });

    vi.advanceTimersByTime(7000);
    await wrapper.setProps({ title: 'Uploading 7 of 10' });
    vi.advanceTimersByTime(7000);
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('turns a working toast into its result', async () => {
    const toast = useToast();
    const saving = toast.loading('Saving');

    expect(toasts[0]?.loading).toBe(true);

    saving.update({ color: 'success', title: 'Saved' });
    expect(toasts[0]).toMatchObject({
      color: 'success',
      title: 'Saved',
      loading: false,
    });

    const uploading = toast.loading({ title: 'Uploading', percentage: 40 });

    uploading.update({ color: 'success', title: 'Uploaded' });
    expect(toasts[0]?.percentage).toBeUndefined();

    saving.close();
    uploading.close();
    await flushPromises();
    expect(toasts).toHaveLength(0);
  });

  it('reads out a toast that changes in place', async () => {
    const toast = useToast();
    const saving = toast.loading('Saving');

    await flushPromises();

    const status = () =>
      document.body.querySelector('.c-toast-region + [role="status"]');

    expect(status()?.textContent).toBe('');

    saving.update({ color: 'success', title: 'Saved' });
    await flushPromises();
    expect(status()?.textContent).toBe('Saved');

    saving.close();
    await flushPromises();
  });

  it('draws the stack once, at the end of the body', async () => {
    const toast = useToast();

    toast.success('One');
    toast.success('Two');
    await flushPromises();

    expect(document.body.querySelectorAll('.c-toast-region')).toHaveLength(1);
    expect(document.body.querySelectorAll('.c-toast')).toHaveLength(2);
  });

  it('rings a bell for primary, takes another icon, or none', () => {
    const icon = (props: Record<string, unknown>) =>
      mount(CToast, {
        props: { title: 'Version 2.4 is out', ...props },
      }).findComponent<typeof CIcon>('.c-toast__icon');

    expect(icon({ color: 'primary' }).props('name')).toBe('bell');
    expect(icon({ color: 'primary', icon: 'star' }).props('name')).toBe('star');
    expect(icon({ color: 'primary', icon: false }).exists()).toBe(false);
    expect(icon({ color: 'error' }).props('name')).toBe('x-circle');
  });

  it('shows a message with the same key once, afresh', () => {
    const toast = useToast();

    toast.success({ key: 'saved', title: 'Settings saved' });
    toast.info('Replication resumed');
    toast.success({ key: 'saved', title: 'Settings saved' });

    expect(toasts.map((each) => each.title)).toEqual([
      'Settings saved',
      'Replication resumed',
    ]);
  });

  it('keeps to the limit set for the app, and a phone’s', () => {
    const toast = useToast();

    configureToasts({ max: 2 });
    ['a', 'b', 'c'].forEach((title) => toast.info(title));
    expect(toasts).toHaveLength(2);

    toast.closeAll();
    configureToasts({ max: 5 });

    // The window (1024 px in jsdom) under the layout's breakpoint: a phone.
    const layout = mount(CLayout, { props: { breakpoint: 1200 } });

    ['a', 'b', 'c', 'd'].forEach((title) => toast.info(title));
    expect(toasts).toHaveLength(3);
    layout.unmount();
  });

  it('reads a warning out at once, as an error', () => {
    const warning = mount(CToast, {
      props: { color: 'warning', title: 'Quota at 90%' },
    });

    expect(warning.attributes('role')).toBe('alert');
  });
});

// jsdom lays nothing out: each part's box, by its class, for these tests.
type Box = Partial<
  Record<'left' | 'top' | 'width' | 'height', number> & {
    parent: HTMLElement;
  }
>;

function layOut(
  boxes: Map<string, Box>,
  windowWidth: number,
  windowHeight = 900,
): void {
  const box = (element: HTMLElement): Box =>
    [...boxes].find(([selector]) => element.matches(selector))?.[1] ?? {};

  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(
    function (this: HTMLElement) {
      return box(this).left ?? 0;
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(
    function (this: HTMLElement) {
      return box(this).top ?? 0;
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
    function (this: HTMLElement) {
      return box(this).width ?? 0;
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    function (this: HTMLElement) {
      return box(this).height ?? 0;
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(
    function (this: HTMLElement) {
      return box(this).parent ?? null;
    },
  );
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(
    function (this: Element) {
      return this === document.documentElement ? windowWidth : 0;
    },
  );
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(
    function (this: Element) {
      return this === document.documentElement
        ? windowHeight
        : (box(this as HTMLElement).height ?? 0);
    },
  );
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const {
        left = 0,
        top = 0,
        width = 0,
        height = 0,
      } = box(this as HTMLElement);

      return {
        x: left,
        y: top,
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        toJSON: () => ({}),
      };
    },
  );
}

describe('CToastRegion', () => {
  afterEach(() => {
    toastDialog.value = null;
    configureToasts({ placement: 'top-right' });
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  // An open drawer: its panel on the right edge, its head 98 px tall.
  function openDrawer(): {
    dialog: HTMLDialogElement;
    boxes: Map<string, Box>;
  } {
    const dialog = document.createElement('dialog');

    dialog.className = 'c-drawer';
    dialog.innerHTML =
      '<div class="c-drawer__panel"><div class="c-drawer__head"></div>' +
      '<div class="c-drawer__body"></div></div>';
    dialog.setAttribute('open', '');
    document.body.append(dialog);

    const panel = dialog.querySelector<HTMLElement>('.c-drawer__panel')!;
    const boxes = new Map<string, Box>([
      ['.c-toast-region', { width: 400, height: 100 }],
      [
        '.c-drawer__panel',
        { left: 960, width: 480, height: 900, parent: dialog },
      ],
      ['.c-drawer__head', { width: 480, height: 98, parent: panel }],
    ]);

    toastDialog.value = dialog;

    return { dialog, boxes };
  }

  // The offsets set from code; one left out is not set.
  function offsets(wrapper: ReturnType<typeof mount>) {
    const style = (wrapper.find('.c-toast-region').element as HTMLElement)
      .style;

    return Object.fromEntries(
      ['top', 'bottom', 'right', 'left']
        .map((name) => [name, style.getPropertyValue(`--_${name}`)])
        .filter(([, value]) => value),
    );
  }

  it('stands beside an open drawer where the window has room for it', async () => {
    const { dialog, boxes } = openDrawer();

    layOut(boxes, 1440);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    // 1440 − 960 + 12: 12 px left of the panel, never over its head.
    expect(offsets(wrapper)).toEqual({ right: '492px' });
    wrapper.unmount();
  });

  it('goes under the drawer’s head where there is no room beside it', async () => {
    const { dialog, boxes } = openDrawer();

    boxes.set('.c-drawer__panel', {
      left: 420,
      width: 480,
      height: 900,
      parent: dialog,
    });
    layOut(boxes, 900);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    expect(offsets(wrapper)).toEqual({ top: '110px' });
    wrapper.unmount();
  });

  it('goes below a modal, and under its head only with no room below', async () => {
    const dialog = document.createElement('dialog');

    dialog.className = 'c-modal';
    dialog.innerHTML =
      '<div class="c-modal__panel"><div class="c-modal__head"></div></div>';
    dialog.setAttribute('open', '');
    document.body.append(dialog);

    const panel = dialog.querySelector<HTMLElement>('.c-modal__panel')!;
    const boxes = new Map<string, Box>([
      ['.c-toast-region', { width: 400, height: 250 }],
      [
        '.c-modal__panel',
        { left: 240, top: 200, width: 420, height: 150, parent: dialog },
      ],
      ['.c-modal__head', { width: 420, height: 66, parent: panel }],
    ]);

    toastDialog.value = dialog;
    layOut(boxes, 900);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    // 200 + 150 + 12: under the whole panel, its actions in view.
    expect(offsets(wrapper)).toEqual({ top: '362px' });

    boxes.set('.c-toast-region', { width: 400, height: 600 });
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersToNextFrame();
    await nextTick();
    // No room below: under the head, 200 + 66 + 12.
    expect(offsets(wrapper)).toEqual({ top: '278px' });

    boxes.set('.c-toast-region', { width: 400, height: 800 });
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersToNextFrame();
    await nextTick();
    // Too tall for that: its last toast stays in the window, 900 − 12 − 800.
    expect(offsets(wrapper)).toEqual({ top: '88px' });
    wrapper.unmount();
  });

  it('keeps clear of the command palette’s search field', async () => {
    const dialog = document.createElement('dialog');

    dialog.className = 'c-command-palette';
    dialog.innerHTML =
      '<div class="c-command-palette__panel"><div class="c-search-list">' +
      '<div class="c-search-list__search"></div></div></div>';
    dialog.setAttribute('open', '');
    document.body.append(dialog);

    const panel = dialog.querySelector<HTMLElement>(
      '.c-command-palette__panel',
    )!;
    const list = dialog.querySelector<HTMLElement>('.c-search-list')!;

    toastDialog.value = dialog;
    layOut(
      new Map<string, Box>([
        ['.c-toast-region', { width: 400, height: 150 }],
        [
          '.c-command-palette__panel',
          { left: 232, top: 108, width: 560, height: 780, parent: dialog },
        ],
        ['.c-search-list', { width: 560, height: 780, parent: panel }],
        ['.c-search-list__search', { width: 560, height: 64, parent: list }],
      ]),
      1024,
    );

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    expect(offsets(wrapper)).toEqual({ top: '184px' });
    wrapper.unmount();
  });

  it('goes back to its place as the drawer leaves', async () => {
    const { dialog, boxes } = openDrawer();

    layOut(boxes, 1440);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    dialog.classList.add('c-drawer--leaving');
    await flushPromises();
    vi.advanceTimersToNextFrame();
    await nextTick();
    expect(offsets(wrapper)).toEqual({});
    wrapper.unmount();
  });

  it('holds a toast closed from the middle where it was while it leaves', async () => {
    // A region of its own with its real transitions, unstubbed.
    const wrapper = mount(CToastRegion, {
      attachTo: document.body,
      global: { stubs: { 'transition-group': false } },
    });
    const toast = useToast();

    toast.info({ title: 'Oldest', duration: 0 });
    const middle = toast.info({ title: 'Middle', duration: 0 });

    toast.info({ title: 'Newest', duration: 0 });
    await flushPromises();
    layOut(new Map([['.c-toast:nth-child(2)', { top: 72 }]]), 1440);

    const leaving = wrapper.findAll('.c-toast')[1]!.element as HTMLElement;

    middle.close();
    await nextTick();
    expect(leaving.classList).toContain('c-toast-leave-active');
    expect(leaving.style.top).toBe('72px');
    wrapper.unmount();
  });

  it('stands where the app puts it, top right by default', async () => {
    const classes = () =>
      document
        .querySelector('.c-toast-region')!
        .className.split(' ')
        .filter((name) => name.startsWith('c-toast-region--'));

    const wrapper = mount(CToastRegion, { attachTo: document.body });

    expect(classes()).toEqual(['c-toast-region--top', 'c-toast-region--right']);
    wrapper.unmount();

    const places: [ToastPlacement, string, string][] = [
      ['top', 'top', 'center'],
      ['top-left', 'top', 'left'],
      ['bottom-right', 'bottom', 'right'],
      ['bottom', 'bottom', 'center'],
      ['bottom-left', 'bottom', 'left'],
      ['top-right', 'top', 'right'],
    ];

    for (const [placement, edge, side] of places) {
      configureToasts({ placement });

      const each = mount(CToastRegion, { attachTo: document.body });

      await nextTick();
      expect(classes()).toEqual([
        `c-toast-region--${edge}`,
        `c-toast-region--${side}`,
      ]);
      each.unmount();
    }
  });

  it('spans the width under the layout’s breakpoint, wherever the app sets it', async () => {
    const phone = () =>
      document
        .querySelector('.c-toast-region')!
        .classList.contains('c-toast-region--phone');
    const wrapper = mount(CToastRegion, { attachTo: document.body });

    expect(phone()).toBe(false);

    // The window (1024 px in jsdom) under the layout's breakpoint.
    const layout = mount(CLayout, { props: { breakpoint: 1200 } });

    await nextTick();
    expect(phone()).toBe(true);

    layout.unmount();
    await nextTick();
    expect(phone()).toBe(false);
    wrapper.unmount();
  });

  it('keeps the newest first for the keyboard wherever it stands', async () => {
    configureToasts({ placement: 'bottom' });

    const wrapper = mount(CToastRegion, { attachTo: document.body });
    const toast = useToast();

    toast.info({ title: 'Older', duration: 0 });
    toast.info({ title: 'Newer', duration: 0 });
    await flushPromises();

    expect(
      wrapper.findAll('.c-toast__title').map((title) => title.text()),
    ).toEqual(['Newer', 'Older']);
    wrapper.unmount();
  });

  it('hangs under the header at the top, above the phone’s bottom bar at the bottom', async () => {
    const header = document.createElement('div');
    const bar = document.createElement('div');

    header.className = 'c-layout__header';
    bar.className = 'c-layout__bottombar';
    document.body.append(header, bar);
    layOut(
      new Map<string, Box>([
        ['.c-toast-region', { width: 366, height: 100 }],
        ['.c-layout__header', { top: 0, height: 56 }],
        ['.c-layout__bottombar', { top: 770, height: 74 }],
      ]),
      390,
      844,
    );

    const wrapper = mount(CToastRegion, { attachTo: document.body });

    await nextTick();
    // 56 + 12.
    expect(offsets(wrapper)).toEqual({ top: '68px' });

    // Put elsewhere while on screen: measured afresh, in the next frame.
    configureToasts({ placement: 'bottom' });
    await nextTick();
    vi.advanceTimersToNextFrame();
    await nextTick();
    // 844 − 770 + 12: 12 px above the bar.
    expect(offsets(wrapper)).toEqual({ bottom: '86px' });
    wrapper.unmount();
  });

  it('keeps clear of a banner over the header, and follows it as it closes', async () => {
    // jsdom has no ResizeObserver: one that reports a size change of an
    // element it watches when told to.
    const watched = new Map<Element, () => void>();

    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private report: () => void) {}

        observe(element: Element): void {
          watched.set(element, this.report);
        }

        disconnect(): void {
          watched.forEach((report, element) => {
            if (report === this.report) {
              watched.delete(element);
            }
          });
        }
      },
    );

    // CLayout's header slot: a banner of 48 px above the 56 px header.
    const header = document.createElement('div');

    header.className = 'c-layout__header';
    header.innerHTML = '<div class="c-alert"></div><header></header>';
    document.body.append(header);

    const boxes = new Map<string, Box>([
      ['.c-toast-region', { width: 400, height: 100 }],
      ['.c-layout__header', { top: 0, height: 104 }],
    ]);

    layOut(boxes, 1440);

    const wrapper = mount(CToastRegion, { attachTo: document.body });

    await nextTick();
    // 48 + 56 + 12.
    expect(offsets(wrapper)).toEqual({ top: '116px' });

    // The banner slides shut: the header slot gets shorter.
    boxes.set('.c-layout__header', { top: 0, height: 56 });
    watched.get(header)!();
    vi.advanceTimersToNextFrame();
    await nextTick();
    expect(offsets(wrapper)).toEqual({ top: '68px' });
    wrapper.unmount();
    vi.unstubAllGlobals();
  });

  it('stands beside an open drawer from a bottom corner too', async () => {
    configureToasts({ placement: 'bottom-right' });

    const { dialog, boxes } = openDrawer();

    // 12 px above the window's bottom edge, by the stylesheet.
    boxes.set('.c-toast-region', { top: 788, width: 400, height: 100 });
    layOut(boxes, 1440);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    expect(offsets(wrapper)).toEqual({ right: '492px' });
    wrapper.unmount();
  });

  it('keeps clear of the drawer’s footer from the bottom where there is no room beside it', async () => {
    configureToasts({ placement: 'bottom-right' });

    const { dialog, boxes } = openDrawer();
    const panel = dialog.querySelector<HTMLElement>('.c-drawer__panel')!;
    const footer = document.createElement('div');

    footer.className = 'c-drawer__footer';
    panel.append(footer);
    boxes.set('.c-toast-region', { top: 788, width: 400, height: 100 });
    boxes.set('.c-drawer__panel', {
      left: 420,
      width: 480,
      height: 900,
      parent: dialog,
    });
    boxes.set('.c-drawer__footer', {
      top: 828,
      width: 480,
      height: 72,
      parent: panel,
    });
    layOut(boxes, 900);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    // 900 − 828 + 12: 12 px above the footer's buttons.
    expect(offsets(wrapper)).toEqual({ bottom: '84px' });
    wrapper.unmount();
  });

  it('goes above a modal from the bottom, and above its footer only with no room above', async () => {
    configureToasts({ placement: 'bottom-right' });

    const dialog = document.createElement('dialog');

    dialog.className = 'c-modal';
    dialog.innerHTML =
      '<div class="c-modal__panel"><div class="c-modal__head"></div>' +
      '<div class="c-modal__footer"></div></div>';
    dialog.setAttribute('open', '');
    document.body.append(dialog);

    const panel = dialog.querySelector<HTMLElement>('.c-modal__panel')!;
    const boxes = new Map<string, Box>([
      ['.c-toast-region', { top: 638, width: 400, height: 250 }],
      [
        '.c-modal__panel',
        { left: 240, top: 450, width: 420, height: 400, parent: dialog },
      ],
      ['.c-modal__head', { width: 420, height: 66, parent: panel }],
      ['.c-modal__footer', { top: 330, width: 420, height: 70, parent: panel }],
    ]);

    toastDialog.value = dialog;
    layOut(boxes, 900);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    // 900 − 450 + 12: over the whole panel, its head in view.
    expect(offsets(wrapper)).toEqual({ bottom: '462px' });

    boxes.set('.c-toast-region', { width: 400, height: 600 });
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersToNextFrame();
    await nextTick();
    // No room above: over the footer, 900 − (450 + 330) + 12.
    expect(offsets(wrapper)).toEqual({ bottom: '132px' });

    boxes.set('.c-toast-region', { width: 400, height: 800 });
    window.dispatchEvent(new Event('resize'));
    vi.advanceTimersToNextFrame();
    await nextTick();
    // Too tall for that: its last toast stays in the window, 900 − 12 − 800.
    expect(offsets(wrapper)).toEqual({ bottom: '88px' });
    wrapper.unmount();
  });

  it('stands in the middle of the room beside an open drawer', async () => {
    configureToasts({ placement: 'top' });

    const { dialog, boxes } = openDrawer();

    boxes.set('.c-drawer__panel', {
      left: 800,
      width: 480,
      height: 900,
      parent: dialog,
    });
    layOut(boxes, 1280);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    // Between 12 px from the left edge and 12 px from the panel.
    expect(offsets(wrapper)).toEqual({ right: '492px', left: '12px' });
    wrapper.unmount();
  });

  it('goes under the head of a drawer that fills a phone, from a left corner too', async () => {
    configureToasts({ placement: 'top-left' });

    const { dialog, boxes } = openDrawer();

    boxes.set('.c-toast-region', { width: 366, height: 100 });
    boxes.set('.c-drawer__panel', {
      left: 0,
      width: 390,
      height: 900,
      parent: dialog,
    });
    layOut(boxes, 390);

    const wrapper = mount(CToastRegion, { attachTo: dialog });

    await nextTick();
    expect(offsets(wrapper)).toEqual({ top: '110px' });
    wrapper.unmount();
  });

  it('holds a toast closed from the middle of a bottom stack by its foot', async () => {
    configureToasts({ placement: 'bottom-left' });

    const wrapper = mount(CToastRegion, {
      attachTo: document.body,
      global: { stubs: { 'transition-group': false } },
    });
    const toast = useToast();

    toast.info({ title: 'Oldest', duration: 0 });
    const middle = toast.info({ title: 'Middle', duration: 0 });

    toast.info({ title: 'Newest', duration: 0 });
    await flushPromises();
    layOut(
      new Map<string, Box>([
        ['.c-toast-region', { height: 300 }],
        ['.c-toast:nth-child(2)', { top: 100, height: 80 }],
      ]),
      1440,
    );

    const leaving = wrapper.findAll('.c-toast')[1]!.element as HTMLElement;

    middle.close();
    await nextTick();
    expect(leaving.classList).toContain('c-toast-leave-active');
    // 300 − 100 − 80: as far from the stack's foot as it was.
    expect(leaving.style.bottom).toBe('120px');
    expect(leaving.style.top).toBe('');
    wrapper.unmount();
  });
});

describe('CToast locale', () => {
  it('names its close button with the provided locale’s word', () => {
    const words = extendLocale(en, { toast: { dismiss: 'Hide message' } });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () =>
        h(CToast, { title: 'Bucket deleted' }),
      ),
    );

    expect(wrapper.get('button').attributes('aria-label')).toBe('Hide message');
    wrapper.unmount();
  });
});
