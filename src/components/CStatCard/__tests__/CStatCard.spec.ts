import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick, type VNode } from 'vue';
import CStatCard from '../CStatCard.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

const NativeNumberFormat = Intl.NumberFormat;

/**
 * The browser's language, whatever the machine running the tests uses: a
 * formatter asked for no language gets `tag`.
 */
function browserLanguage(tag: string): void {
  vi.spyOn(Intl, 'NumberFormat').mockImplementation(function (
    locales?: Intl.LocalesArgument,
    options?: Intl.NumberFormatOptions,
  ) {
    return new NativeNumberFormat(locales ?? tag, options);
  } as typeof Intl.NumberFormat);
}

describe('CStatCard', () => {
  beforeEach(() => {
    browserLanguage('en-US');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('groups a number, rounds it, and sets the unit after it', () => {
    const wrapper = mount(CStatCard, {
      props: { label: 'Objects', value: 1204331.456, precision: 1, unit: 'TB' },
    });

    expect(wrapper.find('.c-stat-card__value').text()).toBe('1,204,331.5TB');
    expect(wrapper.find('.c-stat-card__unit').text()).toBe('TB');
  });

  it('writes the number as the browser’s language does', () => {
    vi.restoreAllMocks();
    browserLanguage('de-DE');

    const wrapper = mount(CStatCard, {
      props: { label: 'Objects', value: 1204331.456, precision: 1, unit: 'TB' },
    });

    expect(wrapper.find('.c-stat-card__value').text()).toBe('1.204.331,5TB');
  });

  it('writes the number in `locale`, the browser’s for a tag it does not take', () => {
    const german = mount(CStatCard, {
      props: { label: 'Objects', value: 1204331.5, precision: 1, locale: 'de' },
    });
    const wrong = mount(CStatCard, {
      props: {
        label: 'Objects',
        value: 1204331.5,
        precision: 1,
        locale: 'en_US',
      },
    });

    expect(german.find('.c-stat-card__value').text()).toBe('1.204.331,5');
    expect(wrong.find('.c-stat-card__value').text()).toBe('1,204,331.5');
  });

  it('shows a dash with no reading, never a zero', () => {
    const empty = mount(CStatCard, { props: { label: 'Latency' } });
    const zero = mount(CStatCard, { props: { label: 'Errors', value: 0 } });

    expect(empty.find('.c-stat-card__value').text()).toBe('—');
    expect(empty.classes()).toContain('c-stat-card--empty');
    expect(zero.find('.c-stat-card__value').text()).toBe('0');
  });

  it('keeps direction and sentiment apart', () => {
    const wrapper = mount(CStatCard, {
      props: {
        label: 'Lag',
        value: 2.4,
        delta: '0.6 s',
        trend: 'down',
        sentiment: 'good',
      },
    });

    expect(wrapper.find('.c-stat-card__delta').classes()).toEqual(
      expect.arrayContaining([
        'c-stat-card__delta--down',
        'c-stat-card__delta--good',
      ]),
    );
  });

  it('is a link with `to`, a plain block without', () => {
    const link = mount(CStatCard, {
      props: { label: 'Failed', value: 3, to: '/drives' },
    });
    const plain = mount(CStatCard, { props: { label: 'Failed', value: 3 } });

    expect(link.element.tagName).toBe('A');
    expect(link.attributes('href')).toBe('/drives');
    expect(link.find('.c-stat-card__go').exists()).toBe(true);
    expect(plain.element.tagName).toBe('DIV');
    expect(plain.find('.c-stat-card__go').exists()).toBe(false);
  });

  it('shows a skeleton while loading, and marks an old reading', () => {
    const loading = mount(CStatCard, {
      props: { label: 'Objects', loading: true },
    });
    const stale = mount(CStatCard, {
      props: { label: 'Used', value: 61, stale: '12 min old' },
    });

    expect(loading.findComponent({ name: 'CSkeleton' }).exists()).toBe(true);
    expect(loading.attributes('aria-busy')).toBe('true');
    expect(stale.find('.c-stat-card__stale').text()).toBe('12 min old');
  });

  it('keeps a number on screen through a refresh, under the busy overlay', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CStatCard, {
      props: { label: 'Lag', value: 2.4, unit: 's', note: 'vs 1 h ago' },
      slots: { chart: () => h('svg', { class: 'line' }) },
    });

    // On screen for a frame: from now on, `loading` is a refresh.
    vi.advanceTimersToNextFrame();

    await wrapper.setProps({ loading: true });

    // Nothing leaves: the number, the note and the chart stay.
    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(false);
    expect(wrapper.find('.c-stat-card__value').text()).toBe('2.4s');
    expect(wrapper.find('.c-stat-card__footnote').text()).toBe('vs 1 h ago');
    expect(wrapper.find('.c-stat-card__chart .line').exists()).toBe(true);

    // Busy is the part that refreshes, not the card round the status.
    const content = wrapper.find('.c-loading__content');

    expect(content.attributes('aria-busy')).toBe('true');
    expect(content.find('.c-stat-card__value').exists()).toBe(true);
    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(
      wrapper.find('.c-stat-card__label').element.closest('[aria-busy]'),
    ).toBeNull();

    vi.advanceTimersByTime(200);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
    expect(content.attributes('inert')).toBeDefined();

    await wrapper.setProps({ loading: false });
    vi.advanceTimersByTime(300);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    expect(content.attributes('aria-busy')).toBeUndefined();
  });

  it('waits for a first number in a skeleton, the foot and chart left out', () => {
    const wrapper = mount(CStatCard, {
      props: { label: 'Lag', loading: true, note: 'vs 1 h ago' },
      slots: { chart: () => h('svg', { class: 'line' }) },
    });

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(true);
    expect(wrapper.find('.c-stat-card__foot').exists()).toBe(false);
    expect(wrapper.find('.c-stat-card__chart').exists()).toBe(false);
    expect(
      wrapper.find('.c-loading__content').attributes('aria-busy'),
    ).toBeUndefined();
  });

  it('waits in a skeleton until first shown, a value given or not', async () => {
    const wrapper = mount(CStatCard, {
      props: { label: 'Lag', value: 2.4, loading: true },
    });

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(true);

    await wrapper.setProps({ loading: false });
    await wrapper.setProps({ loading: true });

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(false);
    expect(wrapper.find('.c-stat-card__value').text()).toBe('2.4');
  });

  it('waits in a skeleton for a fetch started as it mounts', async () => {
    vi.useFakeTimers();

    // `loading` turned on before the first frame: nothing was shown yet.
    const wrapper = mount(CStatCard, { props: { label: 'Lag' } });

    await wrapper.setProps({ loading: true });
    vi.advanceTimersToNextFrame();
    await nextTick();

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(true);
    expect(wrapper.attributes('aria-busy')).toBe('true');
  });

  it('keeps a dash and its note through a refresh', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CStatCard, {
      props: { label: 'Read latency', note: 'No reads in the last hour' },
    });

    vi.advanceTimersToNextFrame();

    await wrapper.setProps({ loading: true });

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(false);
    expect(wrapper.find('.c-stat-card__value').text()).toBe('—');
    expect(wrapper.classes()).toContain('c-stat-card--empty');
    expect(wrapper.find('.c-stat-card__footnote').text()).toBe(
      'No reads in the last hour',
    );
    expect(wrapper.find('.c-loading__content').attributes('aria-busy')).toBe(
      'true',
    );
  });

  it('shows a dash for NaN', () => {
    const wrapper = mount(CStatCard, { props: { label: 'Lag', value: NaN } });

    expect(wrapper.find('.c-stat-card__value').text()).toBe('—');
    expect(wrapper.classes()).toContain('c-stat-card--empty');
  });

  it('keeps a precision out of range to 0–20 digits', () => {
    const negative = mount(CStatCard, {
      props: { label: 'Objects', value: 12.6, precision: -2 },
    });
    const huge = mount(CStatCard, {
      props: { label: 'Ratio', value: 0.5, precision: 40 },
    });

    expect(negative.find('.c-stat-card__value').text()).toBe('13');
    expect(huge.find('.c-stat-card__value').text()).toBe((0.5).toFixed(20));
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

describe('CStatCard in a locale', () => {
  it('writes the number in the locale’s language', () => {
    const wrapper = inLocale({ code: 'en-IN' }, () =>
      h(CStatCard, { label: 'Objects', value: 1204331 }),
    );

    expect(wrapper.get('.c-stat-card__value').text()).toBe('12,04,331');
  });
});
