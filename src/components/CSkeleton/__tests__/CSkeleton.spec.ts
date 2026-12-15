import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CSkeleton from '../CSkeleton.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

function shapes(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll('.c-skeleton__shape');
}

describe('CSkeleton', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('draws one bar, hidden from screen readers, and reads out a label', () => {
    const wrapper = mount(CSkeleton, {
      props: { ariaLabel: 'Loading buckets' },
    });

    expect(shapes(wrapper)).toHaveLength(1);
    expect(shapes(wrapper)[0]?.attributes('aria-hidden')).toBe('true');
    expect(wrapper.find('.c-skeleton__sr').text()).toBe('Loading buckets');
    expect(wrapper.classes()).toContain('c-skeleton--block');
  });

  it('draws as many lines, bars or circles as will arrive', () => {
    expect(shapes(mount(CSkeleton, { props: { repeat: 4 } }))).toHaveLength(4);
    expect(
      shapes(mount(CSkeleton, { props: { type: 'text', repeat: 3 } })),
    ).toHaveLength(3);
    expect(
      shapes(mount(CSkeleton, { props: { type: 'round', repeat: 2 } })),
    ).toHaveLength(2);
  });

  it('falls back to one for a repeat that is not a whole number from 1', () => {
    for (const repeat of [0, -2, Number.NaN]) {
      expect(shapes(mount(CSkeleton, { props: { repeat } }))).toHaveLength(1);
    }

    expect(shapes(mount(CSkeleton, { props: { repeat: 2.7 } }))).toHaveLength(
      2,
    );
  });

  it('gives each text line one line of the surrounding type, a no-break space', () => {
    const wrapper = mount(CSkeleton, { props: { type: 'text', repeat: 2 } });

    for (const line of shapes(wrapper)) {
      expect(line.element.textContent).toBe(' ');
    }
  });

  it('shortens the last line of a paragraph', () => {
    const lines = shapes(
      mount(CSkeleton, { props: { type: 'text', repeat: 3 } }),
    );

    expect(lines[0]?.attributes('style')).toBeUndefined();
    expect(lines[2]?.attributes('style')).toContain('width: 60%');

    const narrow = shapes(
      mount(CSkeleton, { props: { type: 'text', repeat: 2, width: 300 } }),
    );

    expect(narrow[0]?.attributes('style')).toContain('width: 300px');
    expect(narrow[1]?.attributes('style')).toMatch(
      /calc\(300px \* 0\.6\)|calc\(180px\)/,
    );
  });

  it('takes a width per line, the last one repeating', () => {
    const lines = shapes(
      mount(CSkeleton, {
        props: { type: 'text', repeat: 4, width: ['100%', 280, '40%'] },
      }),
    );

    expect(lines.map((line) => line.attributes('style'))).toEqual([
      'width: 100%;',
      'width: 280px;',
      'width: 40%;',
      'width: 40%;',
    ]);
  });

  it('passes the sizes of a block on, a bare number as pixels', () => {
    const style = mount(CSkeleton, {
      props: { height: '40', gap: 16, radius: '999px' },
    }).attributes('style');

    expect(style).toContain('--sk-h: 40px');
    expect(style).toContain('--sk-gap: 16px');
    expect(style).toContain('--sk-r: 999px');
  });

  it('keeps a circle round whatever width it is given', () => {
    const circle = shapes(
      mount(CSkeleton, { props: { type: 'round', width: 200, height: 40 } }),
    );

    expect(circle[0]?.attributes('style')).toBeUndefined();
  });

  it('treats an empty size as the default', () => {
    expect(
      mount(CSkeleton, {
        props: { width: '', height: '', gap: '' },
      }).attributes('style'),
    ).toBeUndefined();
  });

  it('shows nothing for the first 300 ms, but keeps the space', async () => {
    vi.useFakeTimers();
    const wrapper = mount(CSkeleton);

    expect(wrapper.classes()).toContain('c-skeleton--hidden');
    expect(wrapper.find('.c-skeleton__shape').exists()).toBe(true);

    vi.advanceTimersByTime(300);
    await nextTick();

    expect(wrapper.classes()).not.toContain('c-skeleton--hidden');
  });

  it('keeps its shapes when the slot holds only whitespace', () => {
    expect(
      shapes(
        mount(CSkeleton, { props: { repeat: 2 }, slots: { default: '  ' } }),
      ),
    ).toHaveLength(2);
  });

  it('takes a shape of its own, read out once however many parts it has', async () => {
    vi.useFakeTimers();
    const wrapper = mount(CSkeleton, {
      slots: {
        default: () =>
          h('div', { class: 'row' }, [
            h(CSkeleton, { type: 'round', height: 32 }),
            h(CSkeleton, { type: 'text', repeat: 2 }),
          ]),
      },
    });

    vi.advanceTimersByTime(300);
    await nextTick();

    expect(wrapper.findAll('.c-skeleton__sr')).toHaveLength(1);
    expect(shapes(wrapper)).toHaveLength(3);
    expect(wrapper.findAll('.c-skeleton--hidden')).toHaveLength(0);
  });

  it('stands in a line as a span, as wide as its shapes', () => {
    const wrapper = mount(CSkeleton, {
      props: { tag: 'span', width: '1.5ch', height: '0.75em' },
    });

    expect(wrapper.element.tagName).toBe('SPAN');
    expect(wrapper.classes()).toContain('c-skeleton--inline');
  });
});

describe('CSkeleton locale', () => {
  it('reads out the provided locale’s word', () => {
    const words = extendLocale(en, { common: { loading: 'Fetching' } });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () => h(CSkeleton)),
    );

    expect(wrapper.get('.c-skeleton__sr').text()).toBe('Fetching');
    wrapper.unmount();
  });
});
