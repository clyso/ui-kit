import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CBarChart from '../../CBarChart/CBarChart.vue';
import CGauge from '../../CGauge/CGauge.vue';
import CStackedBar from '../../CStackedBar/CStackedBar.vue';

// The `locale` (else the app's) reaches the numbers; `labels` replaces the
// words.
describe('charts in a locale', () => {
  it('write numbers in the locale', () => {
    const bars = mount(CBarChart, {
      props: { data: [{ label: 'a', value: 1234567 }], locale: 'en-IN' },
    });

    // Indian grouping: lakhs, not thousands.
    expect(bars.get('.c-bar-chart__value').text()).toBe('12,34,567');
  });

  it('write percents in the locale', () => {
    const stack = mount(CStackedBar, {
      props: {
        data: [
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

  it('write numbers in the app’s language without a locale of their own', () => {
    const indian = extendLocale(en, { code: 'en-IN' });
    const bars = mount(() =>
      h(CConfigProvider, { locale: indian, target: 'self' }, () =>
        h(CBarChart, { data: [{ label: 'a', value: 1234567 }] }),
      ),
    );

    expect(bars.get('.c-bar-chart__value').text()).toBe('12,34,567');
  });

  it('read a tag the browser does not take in its own language', () => {
    const bars = mount(CBarChart, {
      props: { data: [{ label: 'a', value: 1234 }], locale: 'en_US' },
    });

    expect(bars.get('.c-bar-chart__value').text()).toBe(
      new Intl.NumberFormat().format(1234),
    );
  });
});
