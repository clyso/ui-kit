import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CBarChart from '../../CBarChart/CBarChart.vue';
import CGauge from '../../CGauge/CGauge.vue';
import CStackedBar from '../../CStackedBar/CStackedBar.vue';

// The `locale` reaches the numbers; `labels` replaces the words.
describe('charts in a locale', () => {
  it('write numbers in the locale', () => {
    const bars = mount(CBarChart, {
      props: { items: [{ label: 'a', value: 1234567 }], locale: 'en-IN' },
    });

    // Indian grouping: lakhs, not thousands.
    expect(bars.get('.c-bar-chart__value').text()).toBe('12,34,567');
  });

  it('write percents in the locale', () => {
    const stack = mount(CStackedBar, {
      props: {
        items: [
          { label: 'a', value: 1 },
          { label: 'b', value: 1 },
        ],
        locale: 'en-IN',
      },
    });

    expect(stack.get('.c-stacked-bar__pct').text()).toBe('50%');
  });

  it('read a gauge with its own words', () => {
    const empty = mount(CGauge, {
      props: {
        value: null,
        label: 'Storage',
        labels: { noData: 'no reading yet' },
      },
    });

    expect(empty.get('[role="img"]').attributes('aria-label')).toBe(
      'Storage: no reading yet',
    );
  });

  it('read a tag the browser does not take in its own language', () => {
    const bars = mount(CBarChart, {
      props: { items: [{ label: 'a', value: 1234 }], locale: 'en_US' },
    });

    expect(bars.get('.c-bar-chart__value').text()).toBe(
      new Intl.NumberFormat().format(1234),
    );
  });
});
