import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LogLine } from '../../../types/log';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import CLogViewer from '../CLogViewer.vue';

const LINES: LogLine[] = [
  {
    id: 1,
    time: '14:08:17',
    level: 'info',
    source: 'migration',
    message: 'checkpoint saved',
  },
  {
    id: 2,
    time: '14:08:18',
    level: 'error',
    source: 'worker-3',
    message: 'part-00412.bin: 503 SlowDown',
  },
  {
    id: 3,
    time: '14:08:20',
    level: 'warn',
    source: 'worker-3',
    message: 'retry 2/5 on part-00412.bin',
  },
  {
    id: 4,
    time: '14:08:21',
    level: 'debug',
    source: 'osd.12',
    message: 'heartbeat',
  },
];

function rows(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('.c-log__message').map((m) => m.text());
}

describe('CLogViewer', () => {
  it('draws time, level, source and message, oldest first', () => {
    const wrapper = mount(CLogViewer, { props: { lines: LINES, wrap: true } });
    const first = wrapper.find('.c-log__row');

    expect(first.find('.c-log__time').text()).toBe('14:08:17');
    expect(first.find('.c-log__level').classes()).toContain(
      'c-log__level--info',
    );
    expect(first.find('.c-log__source').text()).toBe('migration');
    expect(rows(wrapper)[0]).toBe('checkpoint saved');
    expect(wrapper.find('.c-log__count').text()).toBe('4 lines');
    expect(wrapper.find('[role="log"]').attributes('aria-live')).toBe('off');
  });

  it('puts the newest on top when asked', () => {
    const wrapper = mount(CLogViewer, {
      props: { lines: LINES, wrap: true, newest: 'top' },
    });

    expect(rows(wrapper)[0]).toBe('heartbeat');
  });

  it('filters by level and counts what is left', async () => {
    const wrapper = mount(CLogViewer, {
      props: { lines: LINES, wrap: true, filter: 'error' },
    });

    expect(rows(wrapper)).toEqual(['part-00412.bin: 503 SlowDown']);
    expect(wrapper.find('.c-log__count').text()).toBe('1 of 4 lines');
  });

  it('keeps the lines that match the search and marks the match', () => {
    const wrapper = mount(CLogViewer, {
      props: { lines: LINES, wrap: true, search: 'part-00412' },
    });

    expect(rows(wrapper)).toHaveLength(2);
    expect(wrapper.find('mark').text()).toBe('part-00412');
  });

  it('formats a date in local time, or with format', () => {
    const at = new Date(2026, 10, 12, 9, 5, 7, 42);
    const wrapper = mount(CLogViewer, {
      props: { lines: [{ time: at, message: 'x' }], wrap: true },
    });

    expect(wrapper.find('.c-log__time').text()).toBe('09:05:07.042');

    const own = mount(CLogViewer, {
      props: {
        lines: [{ time: at.getTime(), message: 'x' }],
        wrap: true,
        format: () => '9:05 AM',
      },
    });

    expect(own.find('.c-log__time').text()).toBe('9:05 AM');
  });

  it('says why it is empty, and shows skeletons while loading', () => {
    expect(mount(CLogViewer, { props: { lines: [] } }).text()).toContain(
      'No lines yet.',
    );
    expect(
      mount(CLogViewer, { props: { lines: LINES, search: 'nothing' } }).text(),
    ).toContain('No lines match.');
    expect(
      mount(CLogViewer, { props: { lines: [], loading: true } }).findAll(
        '.c-log__row--skeleton',
      ),
    ).toHaveLength(6);
  });

  it('draws only the rows in view of a long log', () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({
      id: i,
      message: `line ${i}`,
    }));
    const wrapper = mount(CLogViewer, { props: { lines: many } });

    expect(wrapper.findAll('.c-log__row').length).toBeLessThan(100);
  });

  it('keys repeated ids apart, and never with a place', () => {
    const wrapper = mount(CLogViewer, {
      props: {
        lines: [
          { id: 1, message: 'a' },
          { id: 1, message: 'b' },
          { message: 'c' },
        ],
        wrap: true,
      },
    });

    expect(rows(wrapper)).toEqual(['a', 'b', 'c']);
  });

  it('counts against the whole log while filtered, and marks a source match', () => {
    const wrapper = mount(CLogViewer, {
      props: { lines: LINES, wrap: true, total: 12448, filter: 'error' },
    });

    expect(wrapper.find('.c-log__count').text()).toBe('1 of 12,448 lines');

    const bySource = mount(CLogViewer, {
      props: { lines: LINES, wrap: true, search: 'osd.1' },
    });

    expect(bySource.find('.c-log__source mark').text()).toBe('osd.1');
  });

  it('keeps its head, and the way back to the newest, with no filter or search', () => {
    const wrapper = mount(CLogViewer, {
      props: {
        lines: LINES,
        showFilter: false,
        filterable: false,
        follow: false,
      },
    });

    expect(wrapper.find('.c-log__head').exists()).toBe(true);
    expect(wrapper.find('.c-log__head button').text()).toContain('Latest');
  });

  // jsdom lays nothing out: the box is given a scroll of its own, clamped
  // as a browser clamps it.
  function scrollBox(
    wrapper: ReturnType<typeof mount>,
    box: { scrollHeight: number; clientHeight: number; scrollTop: number },
  ): void {
    const el = wrapper.find('[role="log"]').element;
    let top = box.scrollTop;

    Object.defineProperties(el, {
      scrollHeight: { value: box.scrollHeight, configurable: true },
      clientHeight: { value: box.clientHeight, configurable: true },
      scrollTop: {
        configurable: true,
        get: () => top,
        set: (value: number) => {
          top = Math.max(
            0,
            Math.min(value, box.scrollHeight - box.clientHeight),
          );
        },
      },
    });
  }

  it('stops following on a wheel toward the older lines', async () => {
    const wrapper = mount(CLogViewer, { props: { lines: LINES } });

    scrollBox(wrapper, {
      scrollHeight: 900,
      clientHeight: 300,
      scrollTop: 600,
    });
    await wrapper.find('[role="log"]').trigger('wheel', { deltaY: -40 });
    expect(wrapper.emitted('update:follow')?.at(-1)).toEqual([false]);
  });

  it('keeps following on a wheel over a log too short to scroll', async () => {
    const wrapper = mount(CLogViewer, { props: { lines: LINES } });

    scrollBox(wrapper, { scrollHeight: 300, clientHeight: 300, scrollTop: 0 });
    await wrapper.find('[role="log"]').trigger('wheel', { deltaY: -40 });
    await wrapper.find('[role="log"]').trigger('keydown', { key: 'PageUp' });
    expect(wrapper.emitted('update:follow')).toBeUndefined();
  });

  it('draws every row when the box is as tall as they are', () => {
    const many = Array.from({ length: 300 }, (_, i) => ({
      id: i,
      message: `line ${i}`,
    }));
    const wrapper = mount(CLogViewer, {
      props: { lines: many, height: 'auto' },
    });

    expect(wrapper.findAll('.c-log__row')).toHaveLength(300);
  });

  it('says its words from labels', () => {
    const labels = {
      count: (total: number) => `${total} entries`,
      countFiltered: (shown: number, total: number) =>
        `${shown} of ${total} entries`,
      levelFilter: 'Severity',
      all: 'everything',
      error: 'failures',
      search: 'Find in the log',
      latest: 'Newest',
      noMatch: 'Nothing found.',
    };
    const wrapper = mount(CLogViewer, {
      props: { lines: LINES, total: 12448, follow: false, labels },
    });

    expect(wrapper.find('.c-log__count').text()).toBe('12448 entries');
    expect(wrapper.find('.c-log__levels').text()).toContain('failures');
    expect(wrapper.find('.c-log__levels').text()).toContain('everything');
    expect(wrapper.find('.c-log__search input').attributes('placeholder')).toBe(
      'Find in the log',
    );
    expect(wrapper.find('.c-log__tail button').text()).toContain('Newest');

    const filtered = mount(CLogViewer, {
      props: { lines: LINES, total: 12448, filter: 'error', labels },
    });

    expect(filtered.find('.c-log__count').text()).toBe('1 of 12448 entries');
    expect(
      mount(CLogViewer, {
        props: { lines: LINES, search: 'nothing', labels },
      }).text(),
    ).toContain('Nothing found.');
  });

  it('says it is loading, with a spinner, while lines are shown', () => {
    const wrapper = mount(CLogViewer, {
      props: { lines: LINES, wrap: true, loading: true },
    });
    const count = wrapper.find('.c-log__count');

    expect(count.text()).toBe('Loading…');
    expect(count.find('.c-spinner').exists()).toBe(true);
    expect(wrapper.findAll('.c-log__row--skeleton')).toHaveLength(0);
    expect(rows(wrapper)).toHaveLength(4);

    const named = mount(CLogViewer, {
      props: { lines: LINES, loading: true, labels: { loading: 'Fetching…' } },
    });

    expect(named.find('.c-log__count').text()).toBe('Fetching…');
  });

  it('takes its words from the locale', () => {
    const locale = extendLocale(en, {
      logViewer: {
        label: 'Daemon output',
        count: (total: number) => `${total} entries`,
        error: 'failure',
        empty: 'Nothing logged.',
      },
    });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale }, () =>
        h(CLogViewer, { lines: LINES, total: 12448 }),
      ),
    );

    expect(wrapper.find('[role="log"]').attributes('aria-label')).toBe(
      'Daemon output',
    );
    expect(wrapper.find('.c-log__count').text()).toBe('12448 entries');
    expect(wrapper.find('.c-log__levels').text()).toContain('failure');
    expect(wrapper.find('.c-log__level--error').text()).toBe('failure');
    expect(
      mount(() =>
        h(CConfigProvider, { locale }, () => h(CLogViewer, { lines: [] })),
      ).text(),
    ).toContain('Nothing logged.');
  });
});
