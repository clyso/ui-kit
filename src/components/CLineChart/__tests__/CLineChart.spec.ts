import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CLineChart from '../CLineChart.vue';

enableAutoUnmount(afterEach);

const LABELS = ['00:00', '06:00', '12:00', '18:00', '24:00'];

function mountChart(props: Record<string, unknown> = {}) {
  return mount(CLineChart, {
    props: {
      title: 'Throughput · MiB/s',
      xLabels: LABELS,
      series: [
        { name: 'Frankfurt', data: [100, 200, 680, 400, 160] },
        { name: 'Stockholm', data: [50, null, 300, 250, 90] },
      ],
      ...props,
    },
    attachTo: document.body,
  });
}

describe('CLineChart', () => {
  it('draws one line per series, broken at a missing reading', () => {
    const wrapper = mountChart();
    const lines = wrapper.findAll('.c-line-chart__line');

    expect(lines).toHaveLength(2);
    // Two runs: before and after the gap.
    expect(lines[1].attributes('d')?.match(/M/g)).toHaveLength(2);
    expect(wrapper.text()).toContain('Frankfurt');
  });

  it('names the chart for screen readers', () => {
    const wrapper = mountChart();

    // The focusable plot is an application, so a screen reader hands it the
    // arrows; what a Tab lands on has the name.
    const plot = wrapper.get('.c-line-chart__plot');

    expect(plot.attributes('role')).toBe('application');
    expect(plot.attributes('aria-roledescription')).toBe('line chart');
    expect(plot.attributes('tabindex')).toBe('0');
    expect(plot.attributes('aria-label')).toContain(
      'Frankfurt from 100 to 160',
    );
  });

  it('reads every series at a point with the arrow keys', async () => {
    const wrapper = mountChart();
    const plot = wrapper.get('.c-line-chart__plot');

    await plot.trigger('keydown', { key: 'ArrowRight' });
    await plot.trigger('keydown', { key: 'ArrowRight' });

    const readout = wrapper.get('[role="tooltip"]');

    expect(readout.text()).toContain('06:00');
    expect(readout.text()).toContain('200');
    // The missing reading reads as a dash, not a zero.
    expect(readout.text()).toContain('—');
    expect(plot.attributes('aria-describedby')).toBe(readout.attributes('id'));

    // The reading is announced as the arrows move.
    expect(wrapper.get('[aria-live="polite"]').text()).toContain(
      'Stockholm no reading',
    );

    await plot.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(false);
  });

  it('shows a skeleton while loading and a result with no data', async () => {
    const wrapper = mountChart({ loading: true });

    expect(wrapper.find('svg').exists()).toBe(false);
    await wrapper.setProps({
      loading: false,
      series: [{ name: 'Helsinki', data: [null, null] }],
      emptyText: 'No throughput in the last 24 h',
    });
    expect(wrapper.text()).toContain('No throughput in the last 24 h');
  });

  it('dots a reading with no neighbour, and goes below zero', () => {
    const wrapper = mountChart({
      series: [{ name: 'Delta', data: [-5, null, 3, null, -2] }],
    });
    const labels = wrapper
      .findAll('.c-line-chart__axis text')
      .map((t) => t.text());

    expect(wrapper.findAll('.c-line-chart__point')).toHaveLength(3);
    expect(labels[0]).toBe('-6');
  });

  it('keeps three series at most', () => {
    const wrapper = mountChart({
      series: [1, 2, 3, 4].map((n) => ({ name: `s${n}`, data: [n, n] })),
    });

    expect(wrapper.findAll('.c-line-chart__line')).toHaveLength(3);
  });
});

describe('CLineChart, a third look', () => {
  it('leaves Esc to the page when there is no crosshair', async () => {
    const wrapper = mount(CLineChart, {
      props: {
        series: [{ name: 'a', data: [1, 2, 3] }],
        xLabels: ['x', 'y', 'z'],
      },
    });
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    });

    wrapper.get('[role="application"]').element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('draws a series too long to spread', () => {
    const n = 150_000;

    expect(() =>
      mount(CLineChart, {
        props: {
          series: [{ name: 'a', data: Array.from({ length: n }, (_, i) => i) }],
          xLabels: Array.from({ length: n }, (_, i) => String(i)),
        },
      }),
    ).not.toThrow();
  });

  it('warns in development when given more than three series', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mountChart({
      series: ['a', 'b', 'c', 'd'].map((name) => ({
        name,
        data: [1, 2, 3, 4, 5],
      })),
    });

    expect(wrapper.findAll('.c-line-chart__line')).toHaveLength(3);
    expect(spy.mock.calls.flat().join(' ')).toContain(
      'CLineChart: shows at most 3 series; 4 given.',
    );
    spy.mockRestore();
  });

  it('keeps the last reading inside the plot', () => {
    const wrapper = mountChart();
    const width = Number(wrapper.get('svg').attributes('width'));
    const ends = wrapper
      .findAll('.c-line-chart__line')
      .map((line) =>
        Number(line.attributes('d')?.match(/([\d.]+) [\d.]+$/)?.[1]),
      );

    // The dot (r 3.5 with its ring) at the last reading stays in the box.
    for (const end of ends) {
      expect(end + 4.25).toBeLessThanOrEqual(width);
    }
  });

  it('draws a threshold across the plot, named and valued', () => {
    const wrapper = mountChart({ threshold: 800, thresholdLabel: 'Link' });
    const line = wrapper.get('.c-line-chart__threshold line');

    expect(line.attributes('y1')).toBe(line.attributes('y2'));
    expect(wrapper.get('.c-line-chart__threshold text').text()).toBe(
      'Link · 800',
    );
    // The axis reaches the threshold above the highest reading (680).
    expect(
      wrapper.findAll('.c-line-chart__axis text').map((t) => t.text()),
    ).toContain('800');
  });

  it('hides a series from its legend entry, keeping the others’ colours', async () => {
    const wrapper = mountChart();
    const entries = wrapper.findAll('.c-chart-head__item');

    expect(entries[0].attributes('aria-pressed')).toBe('true');

    await entries[0].trigger('click');

    expect(wrapper.emitted('update:hidden')).toEqual([[['Frankfurt']]]);

    const lines = wrapper.findAll('.c-line-chart__line');

    expect(lines).toHaveLength(1);
    expect(lines[0].classes()).toContain('c-line-chart__line--s2');
    expect(wrapper.find('.c-line-chart__area').exists()).toBe(false);
    expect(
      wrapper.findAll('.c-chart-head__item')[0].attributes('aria-pressed'),
    ).toBe('false');
  });

  it('keeps the last series shown', async () => {
    const wrapper = mountChart({ hidden: ['Frankfurt'] });

    await wrapper.findAll('.c-chart-head__item')[1].trigger('click');

    expect(wrapper.emitted('update:hidden')).toBeUndefined();
    expect(wrapper.findAll('.c-line-chart__line')).toHaveLength(1);
  });
});
