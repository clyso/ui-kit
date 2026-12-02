import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { setDensity, useDensity } from '../../../composables/useDensity';
import { setTheme, useTheme } from '../../../composables/useTheme';
import CDensityPicker from '../../CDensityPicker/CDensityPicker.vue';
import CThemePicker from '../CThemePicker.vue';

let wrapper: VueWrapper | undefined;

afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  setTheme('light');
  setDensity('cozy');
});

async function open(): Promise<void> {
  document.querySelector<HTMLElement>('button')!.click();
  await flushPromises();
  await nextTick();
}

const items = () => [
  ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
];

describe('CThemePicker', () => {
  it('shows the theme that is on, and names it', () => {
    setTheme('dark');
    wrapper = mount(CThemePicker, { attachTo: document.body });

    expect(wrapper.find('button').attributes('aria-label')).toBe('Theme: Dark');
  });

  it('lists the three, ticks the one on, and sets the page’s on a pick', async () => {
    wrapper = mount(CThemePicker, { attachTo: document.body });
    await open();

    expect(items().map((item) => item.textContent?.trim())).toEqual([
      'Light',
      'Dark',
      'High contrast',
    ]);
    expect(items()[0]?.getAttribute('aria-checked')).toBe('true');

    items()[2]?.click();
    await flushPromises();
    expect(useTheme().theme.value).toBe('hc');
  });

  it('keeps setting the page on every pick when unbound', async () => {
    wrapper = mount(CThemePicker, { attachTo: document.body });
    await open();
    items()[1]?.click();
    await flushPromises();
    expect(useTheme().theme.value).toBe('dark');

    await open();
    items()[2]?.click();
    await flushPromises();
    expect(useTheme().theme.value).toBe('hc');
    expect(wrapper.find('button').attributes('aria-label')).toBe(
      'Theme: High contrast',
    );
  });

  it('counts as bound with a value that starts out undefined', async () => {
    wrapper = mount(CThemePicker, {
      attachTo: document.body,
      props: { modelValue: undefined },
    });
    await open();
    items()[1]?.click();
    await flushPromises();

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['dark']);
    expect(useTheme().theme.value).toBe('light');
  });

  it('leaves the page alone when bound', async () => {
    wrapper = mount(CThemePicker, {
      attachTo: document.body,
      props: { modelValue: 'dark' },
    });
    await open();
    items()[2]?.click();
    await flushPromises();

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['hc']);
    expect(useTheme().theme.value).toBe('light');
  });

  it('gives the app’s class and test id to the button, not the menu', async () => {
    wrapper = mount(CThemePicker, {
      attachTo: document.body,
      attrs: { class: 'mine', 'data-testid': 'theme' },
    });
    await open();

    const button = document.querySelector('[data-testid="theme"]');

    expect(button?.tagName).toBe('BUTTON');
    expect(button?.classList.contains('mine')).toBe(true);
    expect(document.querySelector('[role="menu"].mine')).toBeNull();
  });

  it('takes names of its own', async () => {
    wrapper = mount(CThemePicker, {
      attachTo: document.body,
      props: { ariaLabel: 'Colour scheme', labels: { light: 'Bright' } },
    });

    expect(wrapper.find('button').attributes('aria-label')).toBe(
      'Colour scheme: Bright',
    );
  });
});

describe('CDensityPicker', () => {
  it('lists the three densities and sets the page’s on a pick', async () => {
    wrapper = mount(CDensityPicker, { attachTo: document.body });

    expect(wrapper.find('button').attributes('aria-label')).toBe(
      'Density: Cozy',
    );
    await open();
    expect(items().map((item) => item.textContent?.trim())).toEqual([
      'Compact',
      'Cozy',
      'Comfortable',
    ]);

    items()[0]?.click();
    await flushPromises();
    expect(useDensity().density.value).toBe('compact');
  });
});
