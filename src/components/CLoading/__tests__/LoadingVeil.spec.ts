import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import LoadingVeil from '../LoadingVeil.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

const INDICATOR = 14;

/**
 * Places the spinner over a block from `top` to `bottom` in the window, with
 * the given inset: jsdom lays nothing out, so the geometry is given.
 */
async function placed(top: number, bottom: number, inset = '40px') {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      return this.classList.contains('c-loading-veil')
        ? new DOMRect(0, top, 200, bottom - top)
        : new DOMRect(0, 0, 20, INDICATOR);
    },
  );
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    function (this: HTMLElement) {
      return this.classList.contains('c-loading-veil__indicator')
        ? INDICATOR
        : 0;
    },
  );

  const computed = window.getComputedStyle;

  vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
    const style = computed(element);

    return new Proxy(style, {
      get: (target, key) =>
        key === 'scrollPaddingTop' ? inset : Reflect.get(target, key, target),
    });
  });

  const wrapper = mount(LoadingVeil, { props: { shown: true } });

  await flushPromises();

  return wrapper.get<HTMLElement>('.c-loading-veil__indicator').element.style
    .top;
}

describe('LoadingVeil', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stands in the middle of a block too short for its inset', async () => {
    // 25 px: the 40 px inset would put it below the block.
    expect(await placed(100, 125)).toBe('6px');
  });

  it('stands in the middle of what is in view of a tall block', async () => {
    expect(await placed(0, 400)).toBe('193px');
  });

  it('keeps its inset from the edge of a tall block low in the window', async () => {
    // jsdom's window is 768 px tall: only the block's top 68 px are in view.
    expect(await placed(700, 1100)).toBe('40px');
  });
});

describe('LoadingVeil locale', () => {
  it('reads out the provided locale’s word', async () => {
    const words = extendLocale(en, { common: { loading: 'Fetching' } });
    const wrapper = mount(() =>
      h(CConfigProvider, { locale: words }, () =>
        h(LoadingVeil, { shown: true }),
      ),
    );

    await flushPromises();

    expect(wrapper.get('[role="status"]').text()).toBe('Fetching');
    wrapper.unmount();
  });
});
