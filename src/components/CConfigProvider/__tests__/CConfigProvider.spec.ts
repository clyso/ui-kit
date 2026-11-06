import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { useDensity } from '../../../composables/useDensity';
import { useTheme } from '../../../composables/useTheme';
import { THEME_STORAGE_KEY } from '../../../types/theme';
import CConfigProvider from '../CConfigProvider.vue';

const Probe = defineComponent({
  setup() {
    const { theme } = useTheme();
    const { density } = useDensity();

    return () =>
      h('span', { class: 'probe' }, `${theme.value} ${density.value}`);
  },
});

describe('CConfigProvider', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-density');
    document.documentElement.className = '';
  });

  it('gives a scoped subtree the theme class its palette hangs on', () => {
    const wrapper = mount(CConfigProvider, {
      props: { target: 'self', theme: 'dark' },
    });

    expect(wrapper.classes()).toContain('surface-dark');
    expect(wrapper.attributes('data-theme')).toBe('dark');
  });

  it('keeps the theme and density a nested scoped provider sits in', () => {
    const wrapper = mount(CConfigProvider, {
      props: { target: 'self', theme: 'hc', density: 'compact' },
      slots: {
        default: () => h(CConfigProvider, { target: 'self' }, () => h(Probe)),
      },
    });
    const inner = wrapper.findAll('.c-config-provider')[1];

    expect(inner?.classes()).toContain('surface-hc');
    expect(inner?.attributes('data-density')).toBe('compact');
    expect(wrapper.find('.probe').text()).toBe('hc compact');
  });

  it('applies a theme prop to the page without storing it, and puts the page back after', () => {
    const root = document.documentElement;

    root.dataset.theme = 'dark';
    const wrapper = mount(CConfigProvider, {
      props: { theme: 'light', density: 'comfortable' },
    });

    expect(root.dataset.theme).toBe('light');
    expect(root.dataset.density).toBe('comfortable');
    expect(root.classList.contains('surface-light')).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();

    wrapper.unmount();

    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.density).toBeUndefined();
    expect(root.classList.contains('surface-light')).toBe(false);
  });
});
