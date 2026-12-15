import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick, type VNode } from 'vue';
import CTime from '../CTime.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

const NOW = Date.UTC(2026, 10, 19, 14, 26, 0);

function tip(): HTMLElement | null {
  return document.body.querySelector('[role="tooltip"]');
}

enableAutoUnmount(afterEach);

describe('CTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('says how long ago, in a <time> with the exact moment', () => {
    const wrapper = mount(CTime, {
      props: { value: NOW - 5 * 60_000, locale: 'en' },
    });
    const time = wrapper.get('time');

    expect(time.text()).toBe('5 minutes ago');
    expect(time.attributes('datetime')).toBe('2026-11-19T14:21:00.000Z');
    expect(time.attributes('lang')).toBe('en');
  });

  it('moves on by itself', async () => {
    const wrapper = mount(CTime, {
      props: { value: NOW - 50_000, locale: 'en' },
    });

    expect(wrapper.text()).toBe('50 seconds ago');

    await vi.advanceTimersByTimeAsync(20_000);

    expect(wrapper.text()).toBe('1 minute ago');
  });

  it('counts from the clock it is given, and then stands still', async () => {
    const wrapper = mount(CTime, {
      props: { value: NOW - 3600_000, now: NOW, locale: 'en' },
    });

    expect(wrapper.text()).toBe('1 hour ago');

    await vi.advanceTimersByTimeAsync(3600_000);

    expect(wrapper.text()).toBe('1 hour ago');

    await wrapper.setProps({ now: NOW + 3600_000 });

    expect(wrapper.text()).toBe('2 hours ago');
  });

  it('writes the reader’s date and clock, or UTC', () => {
    const at = (format: 'date' | 'time' | 'datetime' | 'utc') =>
      mount(CTime, { props: { value: NOW, format, locale: 'en-GB' } }).text();
    const local = new Date(NOW);

    expect(at('utc')).toBe('14:26:00 UTC');
    expect(at('time')).toBe(
      new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' }).format(local),
    );
    expect(at('date')).toBe(
      new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(local),
    );
    expect(at('datetime')).toContain(at('date'));
  });

  it('shows the exact time on keyboard focus', async () => {
    const wrapper = mount(CTime, {
      props: { value: NOW, locale: 'en' },
      attachTo: document.body,
    });
    const text = wrapper.get('.c-time__text');

    expect(text.attributes('tabindex')).toBe('0');

    await text.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(400);

    expect(tip()?.textContent).toContain('2026');
  });

  it('takes no tab stop inside a control, and none with no tooltip', async () => {
    const inButton = mount(
      {
        components: { CTime },
        template: `<button type="button"><CTime :value="${NOW}" /></button>`,
      },
      { attachTo: document.body },
    );
    const plain = mount(CTime, { props: { value: NOW, tooltip: false } });

    await nextTick();

    expect(
      inButton.get('.c-time__text').attributes('tabindex'),
    ).toBeUndefined();
    expect(plain.get('.c-time__text').attributes('tabindex')).toBeUndefined();
  });

  it('shows a value that is not a date as it is', () => {
    const wrapper = mount(CTime, { props: { value: 'just now' } });

    expect(wrapper.text()).toBe('just now');
    expect(wrapper.get('time').attributes('datetime')).toBeUndefined();
    expect(wrapper.get('.c-time__text').attributes('tabindex')).toBeUndefined();
  });

  it('counts a new value from the time it is now', async () => {
    const wrapper = mount(CTime, {
      props: { value: NOW - 5 * 60_000, locale: 'en' },
    });

    // The clock moves on, no tick due yet; then the value changes.
    vi.setSystemTime(NOW + 30 * 60_000);
    await wrapper.setProps({ value: NOW + 25 * 60_000 });

    expect(wrapper.text()).toBe('5 minutes ago');

    await wrapper.setProps({ now: NOW });
    expect(wrapper.text()).toBe('in 25 minutes');

    vi.setSystemTime(NOW + 40 * 60_000);
    await wrapper.setProps({ now: undefined });
    expect(wrapper.text()).toBe('15 minutes ago');
  });

  it('gives a UTC stamp its date once the day is over', async () => {
    const late = Date.UTC(2026, 10, 19, 23, 59, 0);

    vi.setSystemTime(late);

    const wrapper = mount(CTime, { props: { value: late, format: 'utc' } });

    expect(wrapper.text()).toBe('23:59:00 UTC');

    await vi.advanceTimersByTimeAsync(60_000);

    expect(wrapper.text()).toBe('2026-11-19 23:59:00 UTC');
  });
});

// Inside a provider whose locale changes the given words.
function inLocale(overrides: LocaleOverrides, render: () => VNode | VNode[]) {
  return mount(
    () =>
      h(
        CConfigProvider,
        { locale: extendLocale(en, overrides), target: 'self' },
        render,
      ),
    { attachTo: document.body },
  );
}

describe('CTime in a locale', () => {
  it('writes the date in the locale’s language', () => {
    const wrapper = inLocale({ code: 'en-GB' }, () =>
      h(CTime, { value: NOW, format: 'date' }),
    );

    expect(wrapper.get('time').text()).toBe('19 Nov 2026');
    expect(wrapper.get('time').attributes('lang')).toBe('en-GB');
  });
});
