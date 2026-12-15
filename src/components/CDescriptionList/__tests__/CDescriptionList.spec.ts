import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { h, nextTick, type VNode } from 'vue';
import CDescriptionItem from '../../CDescriptionItem/CDescriptionItem.vue';
import CDescriptionList from '../CDescriptionList.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';
import type { LocaleOverrides } from '../../../i18n/types';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';

// A ResizeObserver that reports the width each test sets.
let width = 1200;
const observers: ResizeObserverCallback[] = [];

beforeEach(() => {
  width = 1200;
  observers.length = 0;
  globalThis.ResizeObserver = class {
    constructor(callback: ResizeObserverCallback) {
      observers.push(callback);
    }

    observe(): void {
      observers.forEach((callback) =>
        callback(
          [{ contentRect: { width } } as ResizeObserverEntry],
          this as unknown as ResizeObserver,
        ),
      );
    }

    disconnect(): void {}

    unobserve(): void {}
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  vi.useRealTimers();
  delete (globalThis as { ResizeObserver?: unknown }).ResizeObserver;
});

function list(props: Record<string, unknown>, items: (() => unknown)[]) {
  return mount(CDescriptionList, {
    props,
    slots: { default: () => items.map((item) => item()) },
  });
}

const item =
  (label: string, value?: string, extra = {}) =>
  () =>
    h(CDescriptionItem, { label, ...extra }, value ? () => value : undefined);

describe('CDescriptionList', () => {
  it('pairs labels and values in a description list, under a title', () => {
    const wrapper = list({ title: 'Details' }, [
      item('Owner', 'Anna Schmidt'),
      item('Size', '412.6 GB'),
    ]);

    expect(wrapper.find('h3').text()).toBe('Details');
    expect(wrapper.findAll('dt').map((dt) => dt.text())).toEqual([
      'Owner',
      'Size',
    ]);
    expect(wrapper.findAll('dd').map((dd) => dd.text())).toEqual([
      'Anna Schmidt',
      '412.6 GB',
    ]);
  });

  it('shows a dash for an empty value', async () => {
    const wrapper = list({}, [item('Lifecycle rule')]);

    expect(wrapper.get('dd [aria-hidden="true"]').text()).toBe('—');
    expect(wrapper.get('dd .c-visually-hidden').text()).toBe('No value');

    await wrapper.setProps({ noValueLabel: 'Not set' });
    expect(wrapper.get('dd .c-visually-hidden').text()).toBe('Not set');
  });

  it('waits for the first values in skeletons, the labels shown', async () => {
    const wrapper = list({ loading: true }, [item('Owner', 'Anna Schmidt')]);

    expect(
      wrapper.find('dd').findComponent({ name: 'CSkeleton' }).exists(),
    ).toBe(true);
    expect(wrapper.find('dt').text()).toBe('Owner');
    expect(wrapper.get('dl').attributes('aria-busy')).toBe('true');

    await wrapper.setProps({ loading: false });
    expect(wrapper.find('dd').text()).toBe('Anna Schmidt');
  });

  it('waits in skeletons for a fetch started as it mounts', async () => {
    vi.useFakeTimers();

    // `loading` turned on before the first frame: nothing was shown yet.
    const wrapper = list({}, [item('Owner', 'Anna Schmidt')]);

    await wrapper.setProps({ loading: true });
    vi.advanceTimersToNextFrame();
    await nextTick();

    expect(
      wrapper.find('dd').findComponent({ name: 'CSkeleton' }).exists(),
    ).toBe(true);
    expect(wrapper.get('dl').attributes('aria-busy')).toBe('true');
  });

  it('keeps the values through a refresh, under the busy overlay', async () => {
    vi.useFakeTimers();

    const wrapper = mount(CDescriptionList, {
      props: { title: 'Details' },
      slots: {
        default: () => [item('Owner', 'Anna Schmidt')(), item('Lifecycle')()],
        extra: () => h('button', 'Edit'),
      },
    });

    // On screen for a frame: from now on, `loading` is a refresh.
    vi.advanceTimersToNextFrame();

    await wrapper.setProps({ loading: true });

    const content = wrapper.find('.c-loading__content');

    expect(wrapper.findComponent({ name: 'CSkeleton' }).exists()).toBe(false);
    expect(content.findAll('dd').map((dd) => dd.text())).toEqual([
      'Anna Schmidt',
      expect.stringContaining('—'),
    ]);
    expect(content.attributes('aria-busy')).toBe('true');
    expect(wrapper.get('dl').attributes('aria-busy')).toBeUndefined();

    vi.advanceTimersByTime(200);
    await nextTick();
    expect(wrapper.find('.c-loading-veil').exists()).toBe(true);
    expect(content.attributes('inert')).toBeDefined();
    expect(wrapper.get('button').element.closest('[inert]')).toBeNull();
  });

  it('takes the columns asked, fewer when narrow, and stacks under 400 px', async () => {
    const wide = list({ column: 3 }, [item('Owner', 'Anna')]);

    await nextTick();
    expect(wide.find('dl').attributes('style')).toContain('--_columns: 3');
    expect(wide.find('dl').classes()).toContain(
      'c-description-list__list--left',
    );

    width = 700;
    const middle = list({ column: 3 }, [item('Owner', 'Anna')]);

    await nextTick();
    expect(middle.find('dl').attributes('style')).toContain('--_columns: 2');

    width = 360;
    const narrow = list({ column: 3 }, [item('Owner', 'Anna')]);

    await nextTick();
    expect(narrow.find('dl').attributes('style')).toContain('--_columns: 1');
    expect(narrow.find('dl').classes()).toContain(
      'c-description-list__list--top',
    );
  });

  it('spans a pair across columns, all of them on request', async () => {
    const wrapper = list({ column: 3 }, [
      item('Description', 'Photos', { span: 'all' }),
      item('Owner', 'Anna', { span: 2 }),
    ]);

    await nextTick();
    const pairs = wrapper.findAll('.c-description-item');

    // Labels on the left: a pair is two tracks, so 3 columns is 6 tracks.
    expect(pairs[0]?.attributes('style')).toContain('grid-column: span 6');
    expect(pairs[1]?.attributes('style')).toContain('grid-column: span 4');
  });

  it('sets an identifier in the code font', () => {
    const wrapper = list({}, [
      item('Cluster ID', 'c-7b4e2f9a', { type: 'id' }),
    ]);

    expect(wrapper.find('dd').classes()).toContain(
      'c-description-item__value--id',
    );
  });
});

// Inside a provider whose locale changes the given words.
function inLocale(overrides: LocaleOverrides, render: () => VNode | VNode[]) {
  return mount(
    () =>
      h(
        CConfigProvider,
        { locale: extendLocale(en, overrides), target: 'self' },
        render,
      ),
    { attachTo: document.body },
  );
}

describe('CDescriptionList in a locale', () => {
  it('reads the locale’s words for an empty value', () => {
    const wrapper = inLocale({ descriptionList: { noValue: 'Not set' } }, () =>
      h(CDescriptionList, () => h(CDescriptionItem, { label: 'Owner' })),
    );

    expect(wrapper.get('dd .c-visually-hidden').text()).toBe('Not set');
  });
});
