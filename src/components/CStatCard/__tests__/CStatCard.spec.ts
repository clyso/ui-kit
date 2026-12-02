import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CStatCard from '../CStatCard.vue';

describe('CStatCard', () => {
  it('groups a number, rounds it, and sets the unit after it', () => {
    const wrapper = mount(CStatCard, {
      props: { label: 'Objects', value: 1204331.456, precision: 1, unit: 'TB' },
    });

    expect(wrapper.find('.c-stat-card__value').text()).toBe('1,204,331.5TB');
    expect(wrapper.find('.c-stat-card__unit').text()).toBe('TB');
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
