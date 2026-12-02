import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import type { TabItem } from '../../../types/tabs';
import CTabs from '../CTabs.vue';

const TABS: TabItem<string>[] = [
  { key: 'servers', label: 'Servers', count: 48 },
  { key: 'archive', label: 'Archive', disabled: true },
  { key: 'drives', label: 'Drives', count: null },
  { key: 'alerts', label: 'Alerts', count: 3, countColor: 'warning' },
];

let wrapper: VueWrapper | undefined;

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
});

function mountTabs(
  slots: { default?: (props: { active: string }) => unknown } = {},
): VueWrapper {
  const mounted: VueWrapper = mount(CTabs, {
    attachTo: document.body,
    props: {
      items: TABS,
      modelValue: 'servers',
      'onUpdate:modelValue': (modelValue: string | number) =>
        void mounted.setProps({ modelValue }),
    },
    slots: slots as never,
  });

  wrapper = mounted;

  return mounted;
}

const tabs = (w: VueWrapper) => w.findAll('[role="tab"]');
const value = (w: VueWrapper) =>
  (w.props() as { modelValue: string }).modelValue;

describe('CTabs', () => {
  it('marks the open tab and leaves only it in the Tab order', () => {
    const w = mountTabs();

    expect(tabs(w).map((tab) => tab.attributes('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(tabs(w).map((tab) => tab.attributes('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
      '-1',
    ]);
  });

  it('shows a count, keeps the room of a null one, badges an alert', () => {
    const w = mountTabs();

    expect(tabs(w)[0]?.find('.c-tabs__count').text()).toBe('48');
    expect(tabs(w)[2]?.find('.c-tabs__count').exists()).toBe(true);
    // A skeleton holds the room; a screen reader hears it is loading.
    expect(
      tabs(w)[2]?.findComponent({ name: 'CSkeleton' }).attributes('class'),
    ).toContain('c-skeleton--inline');
    expect(tabs(w)[2]?.find('.c-tabs__count').text()).toBe('Loading');
    expect(tabs(w)[3]?.findComponent({ name: 'CBadge' }).exists()).toBe(true);
  });

  it('opens on a click, but not a disabled tab', async () => {
    const w = mountTabs();

    await tabs(w)[1]?.trigger('click');
    expect(value(w)).toBe('servers');

    await tabs(w)[2]?.trigger('click');
    expect(value(w)).toBe('drives');
  });

  it('moves with the arrows past disabled tabs, wrapping, and with Home and End', async () => {
    const w = mountTabs();
    const press = async (key: string) => {
      await w.find('[role="tablist"]').trigger('keydown', { key });
      await nextTick();
    };

    await press('ArrowRight');
    expect(value(w)).toBe('drives');
    expect(document.activeElement?.textContent).toContain('Drives');

    await press('ArrowRight');
    await press('ArrowRight');
    expect(value(w)).toBe('servers');

    await press('ArrowLeft');
    expect(value(w)).toBe('alerts');

    await press('Home');
    expect(value(w)).toBe('servers');

    await press('End');
    expect(value(w)).toBe('alerts');
  });

  it('draws the open tab’s content in a panel labelled by it', async () => {
    const w = mountTabs({
      default: ({ active }: { active: string }) => h('p', `Panel ${active}`),
    });
    const panel = w.find('[role="tabpanel"]');

    expect(panel.text()).toBe('Panel servers');
    expect(panel.attributes('aria-labelledby')).toBe(
      tabs(w)[0]?.attributes('id'),
    );
    expect(tabs(w)[0]?.attributes('aria-controls')).toBe(
      panel.attributes('id'),
    );
  });

  it('is only the row without content', () => {
    const w = mountTabs();

    expect(w.find('[role="tabpanel"]').exists()).toBe(false);
    expect(tabs(w)[0]?.attributes('aria-controls')).toBeUndefined();
  });
});
