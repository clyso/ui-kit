import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import CCopyButton from '../CCopyButton.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

enableAutoUnmount(afterEach);

describe('CCopyButton', () => {
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('copies the value, says so in a tooltip, and goes back', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CCopyButton, {
      props: { value: 'AKIA2X7Q' },
      attachTo: document.body,
    });
    const button = wrapper.get('button');

    expect(button.text()).toBe('Copy');
    expect(button.classes()).toContain('c-button--tertiary');
    expect(document.querySelector('[role="tooltip"]')).toBeNull();

    await button.trigger('click');
    await vi.advanceTimersByTimeAsync(0);

    expect(writeText).toHaveBeenCalledWith('AKIA2X7Q');
    expect(wrapper.emitted('copy')).toEqual([['AKIA2X7Q']]);
    // The label never changes: the result is a tooltip and a tick.
    expect(button.text()).toBe('Copy');
    expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(
      'Copied',
    );
    expect(wrapper.get('[role="status"]').text()).toBe('Copied');
    expect(wrapper.find('.c-copy-glyph__icon--copied').exists()).toBe(true);

    await vi.advanceTimersByTimeAsync(1500);

    expect(button.text()).toBe('Copy');
    expect(wrapper.get('[role="status"]').text()).toBe('');
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('takes its words, its size and its look', () => {
    const wrapper = mount(CCopyButton, {
      props: {
        value: 'x',
        label: 'Copy command',
        size: 'xs',
        variant: 'ghost',
      },
    });
    const button = wrapper.get('button');

    expect(button.text()).toBe('Copy command');
    expect(button.classes()).toContain('c-button--xs');
    expect(button.classes()).toContain('c-button--ghost');
  });

  it('is named by its label when it shows the icon alone', async () => {
    const wrapper = mount(CCopyButton, {
      props: { value: 'req-7b4e', label: 'Copy request ID', iconOnly: true },
      attachTo: document.body,
    });
    const button = wrapper.get('button');

    expect(button.attributes('aria-label')).toBe('Copy request ID');
    expect(button.text()).toBe('');
    expect(wrapper.get('[role="status"]').text()).toBe('');

    await button.trigger('click');
    await Promise.resolve();
    await Promise.resolve();

    // Its name stays; the result is said once and shown in the tooltip.
    expect(button.attributes('aria-label')).toBe('Copy request ID');
    expect(wrapper.get('[role="status"]').text()).toBe('Copied');
    expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(
      'Copied',
    );
  });

  it('copies nothing while disabled', async () => {
    const wrapper = mount(CCopyButton, {
      props: { value: 'x', disabled: true },
    });

    await wrapper.get('button').trigger('click');

    expect(writeText).not.toHaveBeenCalled();
    expect(wrapper.emitted('copy')).toBeUndefined();
  });

  it('says so for a moment when the browser refuses', async () => {
    vi.useFakeTimers();
    writeText.mockRejectedValue(new Error('denied'));
    Object.assign(document, { execCommand: vi.fn().mockReturnValue(false) });

    const wrapper = mount(CCopyButton, {
      props: { value: 'x', failedText: 'Not copied' },
      attachTo: document.body,
    });
    const button = wrapper.get('button');
    const status = wrapper.get('[role="status"]');

    await button.trigger('click');
    await vi.advanceTimersByTimeAsync(0);

    expect(wrapper.emitted('copy')).toBeUndefined();
    expect(wrapper.classes()).toContain('c-copy-button--failed');
    expect(button.text()).toBe('Copy');
    expect(status.text()).toBe('Not copied');
    expect(document.querySelector('[role="tooltip"]')?.textContent).toContain(
      'Not copied',
    );

    await vi.advanceTimersByTimeAsync(1500);

    expect(status.text()).toBe('');
    expect(wrapper.classes()).toContain('c-copy-button--idle');
  });

  it('takes its words from a provided locale', () => {
    const wrapper = mount(CConfigProvider, {
      props: {
        target: 'self',
        locale: extendLocale(en, { copyButton: { label: 'Copy it' } }),
      },
      slots: { default: () => h(CCopyButton, { value: 'abc' }) },
    });

    expect(wrapper.get('button').text()).toBe('Copy it');
  });
});
