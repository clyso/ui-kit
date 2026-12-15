import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick } from 'vue';
import CLineChart from '../CLineChart.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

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
    const wrapper = mountChart({
      loading: true,
      series: [
        { name: 'Frankfurt', data: [] },
        { name: 'Stockholm', data: [] },
      ],
    });
    const skeleton = wrapper.get('.c-line-chart > .c-skeleton');

    expect(wrapper.find('svg').exists()).toBe(false);
    expect(skeleton.attributes('aria-busy')).toBe('true');
    expect(skeleton.get('.c-skeleton__sr').text()).toBe('Loading');
    // The header and its legend are in place meanwhile.
    expect(wrapper.text()).toContain('Stockholm');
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

  it('draws five series, each in its own colour, and no more', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const five = mountChart({
      series: [1, 2, 3, 4, 5].map((n) => ({ name: `s${n}`, data: [n, n] })),
    });

    expect(
      five.findAll('.c-line-chart__line').map((line) => line.classes()[1]),
    ).toEqual([1, 2, 3, 4, 5].map((n) => `c-line-chart__line--s${n}`));
    expect(five.findAll('.c-chart-head__item .c-chart-key--s5')).toHaveLength(
      1,
    );
    expect(spy).not.toHaveBeenCalled();

    const six = mountChart({
      series: [1, 2, 3, 4, 5, 6].map((n) => ({ name: `s${n}`, data: [n, n] })),
    });

    expect(six.findAll('.c-line-chart__line')).toHaveLength(5);
    spy.mockRestore();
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

  it('warns in development when given more than five series', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mountChart({
      series: ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => ({
        name,
        data: [1, 2, 3, 4, 5],
      })),
    });

    expect(wrapper.findAll('.c-line-chart__line')).toHaveLength(5);
    expect(spy.mock.calls.flat().join(' ')).toContain(
      'CLineChart: shows at most 5 series; 6 given.',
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

  it('draws in a box narrower than its y labels', () => {
    const spy = vi
      .spyOn(HTMLElement.prototype, 'clientWidth', 'get')
      .mockReturnValue(20);

    const wrapper = mountChart();

    spy.mockRestore();
    expect(wrapper.findAll('.c-line-chart__line')).toHaveLength(2);
  });

  it('draws a threshold across the plot, named and valued', () => {
    const wrapper = mountChart({ threshold: 800, thresholdText: 'Link' });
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

  it('keeps its lines through a refresh, busy under the veil', async () => {
    vi.useFakeTimers();

    try {
      const wrapper = mountChart();

      await wrapper.setProps({ loading: true });

      const content = wrapper.get('.c-loading__content');

      expect(wrapper.find('.c-skeleton').exists()).toBe(false);
      expect(content.findAll('.c-line-chart__line')).toHaveLength(2);
      expect(content.attributes('aria-busy')).toBe('true');

      vi.advanceTimersByTime(200);
      await nextTick();
      expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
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

// 9 December 2026, local time: the chart reads times in the browser's zone.
const at = (hour: number, minute = 0) =>
  new Date(2026, 11, 9, hour, minute).getTime();

// jsdom lays nothing out: the plot gets a box as wide as the chart (360).
function boxSvg(wrapper: ReturnType<typeof mount>): void {
  const svg = wrapper.get('svg').element;

  vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 360,
    bottom: 200,
    width: 360,
    height: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

function mountTimed(props: Record<string, unknown> = {}) {
  return mount(CLineChart, {
    props: {
      title: 'Throughput · MiB/s',
      locale: 'en-GB',
      // Hourly, with 02:00 and 03:00 missing: readings stand where their
      // time falls.
      timestamps: [at(0), at(1), at(4), at(5), at(6)],
      series: [{ name: 'Frankfurt', data: [100, 200, 300, 400, 500] }],
      ...props,
    },
    attachTo: document.body,
  });
}

// The x of each point of a path, in order.
const xs = (d: string | undefined) =>
  [...(d ?? '').matchAll(/[ML](-?[\d.]+) /g)].map((m) => Number(m[1]));

// A pointer event as a browser sends it: jsdom has no PointerEvent.
function pointer(
  wrapper: ReturnType<typeof mount>,
  type: string,
  init: { pointerType: string; clientX: number; button?: number },
): Promise<void> {
  const event = new MouseEvent(type, {
    bubbles: true,
    clientX: init.clientX,
    button: init.button ?? 0,
  });

  Object.defineProperty(event, 'pointerType', { value: init.pointerType });
  Object.defineProperty(event, 'pointerId', { value: 1 });
  wrapper.get('svg').element.dispatchEvent(event);

  return nextTick();
}

describe('CLineChart on a time axis', () => {
  it('places readings by their time, not one a step', () => {
    const wrapper = mountTimed();
    const [x0, x1, x2, , x4] = xs(
      wrapper.get('.c-line-chart__line').attributes('d'),
    );

    // 00:00 → 01:00 is an hour; 01:00 → 04:00 three.
    expect((x2 - x1) / (x1 - x0)).toBeCloseTo(3, 1);
    expect((x4 - x0) / (x1 - x0)).toBeCloseTo(6, 1);
  });

  it('picks round ticks and reads them, and the readout, in the locale', async () => {
    const wrapper = mountTimed();
    const labels = wrapper
      .findAll('.c-line-chart__axis text')
      .map((t) => t.text());

    expect(labels).toContain('9 Dec');
    expect(labels).toContain('02:00');

    await wrapper.get('[role="application"]').trigger('keydown', {
      key: 'ArrowRight',
    });
    expect(wrapper.get('[role="tooltip"]').text()).toContain('9 Dec, 00:00');
    // The summary names the period.
    expect(
      wrapper.get('[role="application"]').attributes('aria-label'),
    ).toContain('Throughput · MiB/s, 9 Dec, 00:00 to 9 Dec, 06:00:');

    const us = mountTimed({ locale: 'en-US' });

    expect(
      us.findAll('.c-line-chart__axis text').map((t) => t.text()),
    ).toContain('2:00 AM');
  });

  it('zooms into the period a mouse drags across', async () => {
    const wrapper = mountTimed();

    boxSvg(wrapper);

    const mouse = (clientX: number) => ({ pointerType: 'mouse', clientX });

    // The plot runs from about x 40 to 354: drag across its right half.
    await pointer(wrapper, 'pointerdown', mouse(200));
    await pointer(wrapper, 'pointermove', mouse(354));
    expect(wrapper.find('.c-line-chart__zoom').exists()).toBe(true);
    await pointer(wrapper, 'pointerup', mouse(354));

    const [[period]] = wrapper.emitted('update:zoom') as [[number, number]][];

    expect(period[0]).toBeGreaterThan(at(2));
    expect(period[1]).toBeCloseTo(at(6), -3);
    expect(wrapper.find('.c-line-chart__zoom').exists()).toBe(false);
  });

  it('takes a short drag for a click, and a finger for reading', async () => {
    const wrapper = mountTimed();

    boxSvg(wrapper);

    await pointer(wrapper, 'pointerdown', {
      pointerType: 'mouse',
      clientX: 200,
    });
    await pointer(wrapper, 'pointerup', { pointerType: 'mouse', clientX: 203 });
    await pointer(wrapper, 'pointerdown', {
      pointerType: 'touch',
      clientX: 100,
    });
    await pointer(wrapper, 'pointermove', {
      pointerType: 'touch',
      clientX: 300,
    });
    await pointer(wrapper, 'pointerup', { pointerType: 'touch', clientX: 300 });
    // The right button does not drag either.
    await pointer(wrapper, 'pointerdown', {
      pointerType: 'mouse',
      clientX: 100,
      button: 2,
    });
    await pointer(wrapper, 'pointerup', { pointerType: 'mouse', clientX: 300 });

    expect(wrapper.emitted('update:zoom')).toBeUndefined();
    // The finger read the reading under it instead.
    expect(wrapper.find('[role="tooltip"]').exists()).toBe(true);
  });

  it('draws a zoomed period alone, clipped, with a way back', async () => {
    const wrapper = mountTimed({ zoom: [at(4), at(6)] });

    // The axis fits the readings in view: 300 to 500, not 100.
    const labels = wrapper
      .findAll('.c-line-chart__axis text')
      .map((t) => t.text());

    expect(labels).not.toContain('100');
    // One reading past the edge, so the line runs out of the period.
    expect(xs(wrapper.get('.c-line-chart__line').attributes('d'))).toHaveLength(
      4,
    );
    expect(wrapper.find('clipPath').exists()).toBe(true);

    const reset = wrapper.get('.c-line-chart__reset');

    expect(reset.text()).toBe('Reset zoom');
    await reset.trigger('click');
    expect(wrapper.emitted('update:zoom')).toEqual([[null]]);
    expect(document.activeElement).toBe(
      wrapper.get('[role="application"]').element,
    );
  });

  it('zooms with + and −, and Esc shows the whole period', async () => {
    const wrapper = mountTimed();
    const plot = wrapper.get('[role="application"]');

    expect(plot.attributes('aria-label')).toContain(
      'Plus and minus zoom in and out',
    );

    // Around the crosshair at 05:00: three hours, kept inside the readings.
    await plot.trigger('keydown', { key: 'End' });
    await plot.trigger('keydown', { key: 'ArrowLeft' });
    await plot.trigger('keydown', { key: '+' });

    const zooms = wrapper.emitted('update:zoom') as [[number, number]][];

    expect(zooms[0][0]).toEqual([at(3), at(6)]);
    expect(wrapper.get('[aria-live="polite"]').text()).toBe(
      '9 Dec, 03:00 to 9 Dec, 06:00',
    );

    await wrapper.setProps({ zoom: zooms[0][0] });
    await plot.trigger('keydown', { key: '-' });
    expect(wrapper.emitted('update:zoom')?.[1]).toEqual([null]);

    await wrapper.setProps({ zoom: [at(4), at(6)] });
    // The first Esc takes the crosshair away, the second the zoom.
    await plot.trigger('keydown', { key: 'Escape' });
    expect(wrapper.emitted('update:zoom')).toHaveLength(2);
    await plot.trigger('keydown', { key: 'Escape' });
    expect(wrapper.emitted('update:zoom')?.[2]).toEqual([null]);
  });

  it('leaves + and − to the page on labels', async () => {
    const wrapper = mountChart();
    const event = new KeyboardEvent('keydown', { key: '+', cancelable: true });

    wrapper.get('[role="application"]').element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('CLineChart in a group', () => {
  it('shows where another chart of its group points', async () => {
    const throughput = mountTimed({ group: 'frankfurt' });
    // Every 30 minutes: it meets the other at the nearest reading.
    const latency = mountTimed({
      group: 'frankfurt',
      timestamps: Array.from({ length: 13 }, (_, i) => at(0, i * 30)),
      series: [
        { name: 'p99', data: Array.from({ length: 13 }, (_, i) => 20 + i) },
      ],
    });
    const other = mountTimed({ group: 'stockholm' });
    const plot = throughput.get('[role="application"]');

    await plot.trigger('keydown', { key: 'ArrowRight' });
    await plot.trigger('keydown', { key: 'ArrowRight' });

    expect(latency.get('[role="tooltip"]').text()).toContain('9 Dec, 01:00');
    expect(latency.get('[role="tooltip"]').text()).toContain('22');
    expect(other.find('[role="tooltip"]').exists()).toBe(false);
    // Shown, not said: only the chart in use speaks.
    expect(latency.get('[aria-live="polite"]').text()).toBe('');

    await plot.trigger('keydown', { key: 'Escape' });
    expect(latency.find('[role="tooltip"]').exists()).toBe(false);
  });

  it('meets charts on labels at the same label', async () => {
    const first = mountChart({ group: 'labels' });
    const second = mountChart({
      group: 'labels',
      xLabels: ['06:00', '12:00'],
      series: [{ name: 'Vienna', data: [7, 8] }],
    });

    await first
      .get('[role="application"]')
      .trigger('keydown', { key: 'ArrowRight' });
    // 00:00 is not on the second chart.
    expect(second.find('[role="tooltip"]').exists()).toBe(false);

    await first
      .get('[role="application"]')
      .trigger('keydown', { key: 'ArrowRight' });
    expect(second.get('[role="tooltip"]').text()).toContain('06:00');
    expect(second.get('[role="tooltip"]').text()).toContain('7');
  });
});

describe('CLineChart with many readings', () => {
  it('draws a few readings a pixel and reads every real one', async () => {
    const n = 50_000;
    // A sine with one tall spike: thinning keeps the spike.
    const data = Array.from({ length: n }, (_, i) =>
      i === 31_234 ? 5000 : Math.round(500 + 300 * Math.sin(i / 700)),
    );
    const wrapper = mountTimed({
      timestamps: Array.from({ length: n }, (_, i) => at(0) + i * 1000),
      series: [{ name: 'Frankfurt', data }],
    });
    const d = wrapper.get('.c-line-chart__line').attributes('d');
    const ys = [...(d ?? '').matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((m) =>
      Number(m[1]),
    );

    // At most the first, lowest, highest and last of each pixel column.
    expect(ys.length).toBeLessThanOrEqual(4 * 360);
    // The spike is drawn, high above the rest of the line.
    expect(ys.filter((y) => y < 100)).toHaveLength(1);

    // The keyboard steps through the real readings, one by one.
    const plot = wrapper.get('[role="application"]');

    await plot.trigger('keydown', { key: 'Home' });
    await plot.trigger('keydown', { key: 'ArrowRight' });
    expect(wrapper.get('[role="tooltip"]').text()).toContain('00:00:01');
    expect(wrapper.get('[role="tooltip"]').text()).toContain(String(data[1]));
  });
});

describe('CLineChart leaving its group', () => {
  it('takes its cursor along when it goes or changes group', async () => {
    const first = mountChart({ group: 'away' });
    const second = mountChart({ group: 'away' });
    const plot = first.get('[role="application"]');

    await plot.trigger('keydown', { key: 'ArrowRight' });
    expect(second.find('[role="tooltip"]').exists()).toBe(true);

    await first.setProps({ group: 'elsewhere' });
    expect(second.find('[role="tooltip"]').exists()).toBe(false);

    await first.setProps({ group: 'away' });
    await plot.trigger('keydown', { key: 'ArrowRight' });
    expect(second.find('[role="tooltip"]').exists()).toBe(true);

    first.unmount();
    await nextTick();
    expect(second.find('[role="tooltip"]').exists()).toBe(false);
  });

  it('takes its words from the locale', () => {
    const words = extendLocale(en, {
      chart: { keysHint: 'Arrows read the values.' },
      lineChart: {
        role: 'trend chart',
        range: (name, first, last) => `${name}: ${first} → ${last}`,
      },
    });
    const wrapper = mount(
      () =>
        h(CConfigProvider, { locale: words, target: 'self' }, () =>
          h(CLineChart, {
            xLabels: LABELS,
            series: [{ name: 'Frankfurt', data: [100, 200, 680, 400, 160] }],
          }),
        ),
      { attachTo: document.body },
    );
    const plot = wrapper.get('.c-line-chart__plot');

    expect(plot.attributes('aria-roledescription')).toBe('trend chart');
    expect(plot.attributes('aria-label')).toBe(
      'Line chart: Frankfurt: 100 → 160. Arrows read the values.',
    );
  });
});

describe('CLineChart filling its container', () => {
  // jsdom lays nothing out: the container is 400 px tall inside, the
  // chart's title and legend 40 px over its plot.
  function stubLayout() {
    const observed: (() => void)[] = [];

    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          observed.push(callback);
        }

        observe() {}

        disconnect() {}
      },
    );
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains('frame') ? 400 : 0;
      },
    );
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
      function (this: HTMLElement) {
        const svg = this.querySelector('.c-line-chart__plot svg');

        return this.classList.contains('c-line-chart') && svg
          ? 40 + Number(svg.getAttribute('height'))
          : 0;
      },
    );

    return observed;
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function mountIn(props: Record<string, unknown>) {
    return mount(
      {
        render: () =>
          h('div', { class: 'frame' }, [
            h(CLineChart, {
              xLabels: LABELS,
              series: [{ name: 'Frankfurt', data: [100, 200, 680, 400, 160] }],
              ...props,
            }),
          ]),
      },
      { attachTo: document.body },
    );
  }

  const plotHeight = (wrapper: ReturnType<typeof mount>) =>
    wrapper.find('.c-line-chart__plot svg').attributes('height');

  it('gives the plot the height its container leaves under the legend', async () => {
    stubLayout();
    const wrapper = mountIn({ fill: true, height: 120 });

    await nextTick();

    expect(plotHeight(wrapper)).toBe('360');
  });

  it('keeps its own height without fill', async () => {
    stubLayout();
    const wrapper = mountIn({ height: 120 });

    await nextTick();

    expect(plotHeight(wrapper)).toBe('120');
  });
});
