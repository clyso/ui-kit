import { mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import type { TabItem } from '../../../types/tabs';
import CTabs from '../CTabs.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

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

  it('shows no coloured count at zero, neither a badge nor a grey 0', () => {
    wrapper = mount(CTabs, {
      props: {
        modelValue: 'all',
        items: [
          { key: 'all', label: 'All', count: 0 },
          { key: 'alerts', label: 'Alerts', count: 0, countColor: 'warning' },
        ],
      },
    });

    expect(tabs(wrapper)[0]?.find('.c-tabs__count').text()).toBe('0');
    expect(tabs(wrapper)[1]?.text()).not.toContain('0');
    expect(tabs(wrapper)[1]?.findComponent({ name: 'CBadge' }).exists()).toBe(
      false,
    );
    expect(tabs(wrapper)[1]?.find('.c-tabs__count').exists()).toBe(false);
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

  it('with manual activation, moves the focus only, and opens on Enter or Space', async () => {
    const changes: unknown[] = [];

    wrapper = mount(CTabs, {
      attachTo: document.body,
      props: {
        items: TABS,
        modelValue: 'servers',
        activationMode: 'manual',
        'onUpdate:modelValue': (modelValue: string | number) => {
          changes.push(modelValue);
          void wrapper?.setProps({ modelValue });
        },
      },
    });

    const w = wrapper;
    const focused = () => document.activeElement as HTMLElement;
    // A key goes to the focused tab, as in a browser.
    const press = async (key: string) => {
      focused().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
      await nextTick();
    };

    (tabs(w)[0]!.element as HTMLElement).focus();

    await press('ArrowRight');
    expect(focused().textContent).toContain('Drives');
    await press('ArrowRight');
    expect(focused().textContent).toContain('Alerts');
    await press('Home');
    expect(focused().textContent).toContain('Servers');
    await press('End');
    expect(focused().textContent).toContain('Alerts');
    expect(changes).toEqual([]);
    // The open tab keeps the Tab stop: Tab leaves the row, and comes back
    // to the open tab.
    expect(tabs(w)[0]?.attributes('tabindex')).toBe('0');
    expect(tabs(w)[3]?.attributes('tabindex')).toBe('-1');

    // Enter and Space press the focused button, which opens its tab.
    focused().click();
    await nextTick();
    expect(changes).toEqual(['alerts']);
    expect(tabs(w)[3]?.attributes('aria-selected')).toBe('true');
    expect(tabs(w)[3]?.attributes('tabindex')).toBe('0');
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

  it('writes its counts in a provided locale’s format', () => {
    wrapper = mount(CConfigProvider, {
      props: { target: 'self', locale: extendLocale(en, { code: 'en-IN' }) },
      slots: {
        default: () =>
          h(CTabs, {
            items: [{ key: 'servers', label: 'Servers', count: 123456 }],
            modelValue: 'servers',
          }),
      },
    });

    expect(wrapper.get('.c-tabs__count').text()).toBe('1,23,456');
  });
});
