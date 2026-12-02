import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { toasts } from '../../../composables/toastStore';
import { configureToasts, useToast } from '../../../composables/useToast';
import CIcon from '../../CIcon/CIcon.vue';
import CToast from '../CToast.vue';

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

    // jsdom has no matchMedia: a phone's width, for this test.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('767'),
    }));

    ['a', 'b', 'c', 'd'].forEach((title) => toast.info(title));
    expect(toasts).toHaveLength(3);
    vi.unstubAllGlobals();
  });

  it('reads a warning out at once, as an error', () => {
    const warning = mount(CToast, {
      props: { color: 'warning', title: 'Quota at 90%' },
    });

    expect(warning.attributes('role')).toBe('alert');
  });
});
