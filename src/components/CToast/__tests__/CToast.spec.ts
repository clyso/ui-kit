import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { toasts } from '../../../composables/toastStore';
import { useToast } from '../../../composables/useToast';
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
      props: { type: 'success', title: 'Bucket deleted' },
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
      props: { type: 'success', title: 'Saved' },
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
      { type: 'error', title: 'Failed' },
      { type: 'info', title: 'Quota', actions: [{ label: 'Raise' }] },
      { type: 'info', title: 'Saving', loading: true },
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
      props: { type: 'info', title: 'Uploading', progress: 30 },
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
      props: { type: 'success', title: 'Saved' },
    });

    expect(
      wrapper
        .find('.c-toast__timer [role="progressbar"]')
        .attributes('aria-hidden'),
    ).toBe('true');
  });

  it('announces an error as an alert; the stack reads out the rest', () => {
    expect(
      mount(CToast, { props: { type: 'error', title: 'x' } }).attributes(
        'role',
      ),
    ).toBe('alert');
    expect(
      mount(CToast, { props: { type: 'success', title: 'x' } }).attributes(
        'role',
      ),
    ).toBeUndefined();
  });

  it('makes the last action the main one, and closes on any', async () => {
    const retry = vi.fn();
    const wrapper = mount(CToast, {
      props: {
        type: 'error',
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
      props: { type: 'info', title: 'Uploading 3 of 10' },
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

    saving.update({ type: 'success', title: 'Saved' });
    expect(toasts[0]).toMatchObject({
      type: 'success',
      title: 'Saved',
      loading: false,
    });

    const uploading = toast.loading({ title: 'Uploading', progress: 40 });

    uploading.update({ type: 'success', title: 'Uploaded' });
    expect(toasts[0]?.progress).toBeUndefined();

    saving.close();
    uploading.close();
    await flushPromises();
    expect(toasts).toHaveLength(0);
  });

  it('draws the stack once, at the end of the body', async () => {
    const toast = useToast();

    toast.success('One');
    toast.success('Two');
    await flushPromises();

    expect(document.body.querySelectorAll('.c-toast-region')).toHaveLength(1);
    expect(document.body.querySelectorAll('.c-toast')).toHaveLength(2);
  });
});
