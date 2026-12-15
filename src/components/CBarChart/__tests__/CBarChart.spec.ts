import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CBarChart from '../CBarChart.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const ITEMS = [
  { label: 'logs', value: 128 },
  { label: 'photos', value: 847, href: '/b/photos' },
  { label: 'backups', value: 412 },
];

describe('CBarChart', () => {
  it('ranks the rows largest first, each read as name and value', () => {
    const wrapper = mount(CBarChart, { props: { data: ITEMS, title: 'TiB' } });
    const rows = wrapper.findAll('li');

    expect(rows.map((row) => row.get('.c-bar-chart__label').text())).toEqual([
      'photos',
      'backups',
      'logs',
    ]);
    expect(rows[0].text()).toContain('847');
    expect(rows[0].get('a').attributes('href')).toBe('/b/photos');
    expect(
      (rows[0].get('.c-bar-chart__bar').element as HTMLElement).style.width,
    ).toBe('100%');
  });

  it('measures against a limit, cuts to the top rows, keeps the order asked', () => {
    const wrapper = mount(CBarChart, {
      props: { data: ITEMS, max: 1000, limit: 2, sort: false },
    });
    const rows = wrapper.findAll('li');

    expect(rows).toHaveLength(2);
    expect(rows[0].text()).toContain('logs');
    expect(
      (rows[1].get('.c-bar-chart__bar').element as HTMLElement).style.width,
    ).toBe('84.7%');
  });

  it('calls one row out', () => {
    const wrapper = mount(CBarChart, {
      props: { data: ITEMS, focus: 'backups' },
    });

    expect(wrapper.find('.c-bar-chart__rows--focus').exists()).toBe(true);
    expect(wrapper.get('.c-bar-chart__item--focus').text()).toContain(
      'backups',
    );
  });

  it('finds the row to call out by key or label, and mutes nothing without it', () => {
    const items = ITEMS.map((item, i) => ({ ...item, key: i + 1 }));
    const byLabel = mount(CBarChart, {
      props: { data: items, focus: 'backups' },
    });
    const byKey = mount(CBarChart, { props: { data: items, focus: '2' } });
    const missing = mount(CBarChart, { props: { data: items, focus: 'nope' } });

    expect(byLabel.get('.c-bar-chart__item--focus').text()).toContain(
      'backups',
    );
    expect(byKey.get('.c-bar-chart__item--focus').text()).toContain('photos');
    expect(missing.find('.c-bar-chart__rows--focus').exists()).toBe(false);
    expect(
      mount(CBarChart, { props: { data: ITEMS, focus: '' } })
        .find('.c-bar-chart__rows--focus')
        .exists(),
    ).toBe(false);
  });
});

describe('CBarChart, a third look', () => {
  it('calls out one row: a key before a label', () => {
    const wrapper = mount(CBarChart, {
      props: {
        data: [
          { key: 1, label: 'a', value: 2 },
          { label: '1', value: 1 },
        ],
        focus: 1,
      },
    });

    expect(wrapper.findAll('.c-bar-chart__item--focus')).toHaveLength(1);
  });

  it('stands skeleton rows in for the first data, as many as the limit up to five', () => {
    const wrapper = mount(CBarChart, {
      props: { data: [], title: 'TiB', loading: true, limit: 3 },
    });
    const skeleton = wrapper.get('.c-bar-chart > .c-skeleton');

    expect(skeleton.attributes('aria-busy')).toBe('true');
    expect(skeleton.get('.c-skeleton__sr').text()).toBe('Loading');
    expect(skeleton.findAll('.c-bar-chart__row')).toHaveLength(3);
    expect(wrapper.find('ul').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Nothing to compare yet');
  });

  it('keeps its rows through a refresh, busy under the veil', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mount(CBarChart, { props: { data: ITEMS } });

      await wrapper.setProps({ loading: true });

      const content = wrapper.get('.c-loading__content');

      expect(wrapper.find('.c-skeleton').exists()).toBe(false);
      expect(content.findAll('li')).toHaveLength(3);
      expect(content.attributes('aria-busy')).toBe('true');

      vi.advanceTimersByTime(200);
      await nextTick();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
      // The link rows are out of reach meanwhile.
      expect(content.attributes('inert')).toBeDefined();
      expect(wrapper.get('[role="status"]').text()).toBe('Loading');

      await wrapper.setProps({ loading: false });
      vi.advanceTimersByTime(300);
      await nextTick();
      expect(content.attributes('aria-busy')).toBeUndefined();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('CBarChart, grouped', () => {
  const TRAFFIC = [
    { label: 'logs', value: [208, 940] },
    { label: 'photos', value: [1840, 312] },
    { label: 'exports', value: [530] },
  ];

  function mountGrouped(props: Record<string, unknown> = {}) {
    return mount(CBarChart, {
      props: { data: TRAFFIC, series: ['Read', 'Written'], ...props },
    });
  }

  it('draws a bar a series in each row, with a legend', () => {
    const wrapper = mountGrouped();
    const rows = wrapper.findAll('li');

    expect(
      wrapper.findAll('.c-chart-head__item').map((item) => item.text()),
    ).toEqual(['Read', 'Written']);
    // Ranked by the first value.
    expect(rows.map((row) => row.get('.c-bar-chart__label').text())).toEqual([
      'photos',
      'exports',
      'logs',
    ]);

    const bars = rows[2].findAll('.c-bar-chart__bar');

    expect(bars.map((bar) => bar.classes()[1])).toEqual([
      'c-bar-chart__bar--s1',
      'c-bar-chart__bar--s2',
    ]);
    // Against the largest value of all, 1 840.
    expect((bars[1].element as HTMLElement).style.width).toBe(
      `${(940 / 1840) * 100}%`,
    );
  });

  it('reads each value after its series’ name, a missing one as such', () => {
    const wrapper = mountGrouped();
    const exports = wrapper.findAll('li')[1];
    const values = exports.findAll('.c-bar-chart__value');

    expect(values[0].text()).toBe('Read 530');
    expect(values[0].get('.c-bar-chart__sr').text()).toBe('Read');
    // Written is left out: a dash on screen, "no reading" to a reader.
    expect(values[1].text()).toContain('—');
    expect(values[1].text()).toContain('no reading');
    expect(exports.findAll('.c-bar-chart__bar')[1].classes()).toContain(
      'c-bar-chart__bar--none',
    );
  });

  it('fades the other rows when one is called out', () => {
    const wrapper = mountGrouped({ focus: 'logs' });

    expect(wrapper.get('ul').classes()).toEqual(
      expect.arrayContaining([
        'c-bar-chart__rows--group',
        'c-bar-chart__rows--focus',
      ]),
    );
    expect(wrapper.get('.c-bar-chart__item--focus').text()).toContain('logs');
  });

  it('takes the first value of a list without series, and warns past five', () => {
    const single = mount(CBarChart, {
      props: { data: [{ label: 'a', value: [4, 9] }] },
    });

    expect(single.findAll('.c-bar-chart__bar')).toHaveLength(1);
    expect(single.find('.c-chart-head__item').exists()).toBe(false);
    expect(single.get('.c-bar-chart__value').text()).toBe('4');

    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const many = mountGrouped({ series: ['a', 'b', 'c', 'd', 'e', 'f'] });

    expect(many.findAll('li')[0].findAll('.c-bar-chart__bar')).toHaveLength(5);
    expect(spy.mock.calls.flat().join(' ')).toContain(
      'CBarChart: groups at most 5 series; 6 given.',
    );
    spy.mockRestore();
  });

  it('takes its words from the locale', () => {
    const words = extendLocale(en, {
      barChart: { empty: 'No buckets to compare' },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words, target: 'self' }, () =>
        h(CBarChart, { data: [] }),
      ),
    );

    expect(wrapper.text()).toContain('No buckets to compare');
  });
});
