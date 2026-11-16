import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CBarChart from '../../CBarChart/CBarChart.vue';
import CGauge from '../../CGauge/CGauge.vue';
import CHeatmap from '../../CHeatmap/CHeatmap.vue';
import CStackedBar from '../../CStackedBar/CStackedBar.vue';

// A German console: numbers, percents, day names and words in German.
describe('charts in German', () => {
  it('write numbers in the locale', () => {
    const bars = mount(CBarChart, {
      props: { items: [{ label: 'a', value: 1234.5 }], locale: 'de-DE' },
    });

    expect(bars.get('.c-bar-chart__value').text()).toBe('1.234,5');
  });

  it('write percents with the locale’s space', () => {
    const stack = mount(CStackedBar, {
      props: {
        items: [
          { label: 'a', value: 1 },
          { label: 'b', value: 1 },
        ],
        locale: 'de-DE',
      },
    });

    expect(stack.get('.c-stacked-bar__pct').text()).toBe('50\u00a0%');
  });

  it('read a gauge in German', () => {
    const gauge = mount(CGauge, {
      props: {
        value: 79.6,
        label: 'Speicher',
        locale: 'de-DE',
        labels: { noData: 'keine Daten' },
      },
    });
    const empty = mount(CGauge, {
      props: {
        value: null,
        label: 'Speicher',
        labels: { noData: 'keine Daten' },
      },
    });

    expect(gauge.get('.c-gauge__num').text()).toContain('79,6');
    expect(empty.get('[role="img"]').attributes('aria-label')).toBe(
      'Speicher: keine Daten',
    );
  });

  it('name the days in the locale', () => {
    const heat = mount(CHeatmap, {
      props: { data: [[1], [2]], locale: 'de-DE' },
    });

    // ICU builds differ on the dot ("Mo" or "Mo."): the German name is the point.
    expect(
      heat.findAll('.c-heatmap__day').map((day) => day.text().replace('.', '')),
    ).toEqual(['Mo', 'Di']);
  });
});
