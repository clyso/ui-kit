import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { useDensity } from '../../../composables/useDensity';
import { useOverlayTarget } from '../../../composables/useOverlayLayer';
import { useTheme } from '../../../composables/useTheme';
import { THEME_STORAGE_KEY } from '../../../types/theme';
import CModal from '../../CModal/CModal.vue';
import CConfigProvider from '../CConfigProvider.vue';

const Probe = defineComponent({
  setup() {
    const { theme } = useTheme();
    const { density } = useDensity();

    return () =>
      h('span', { class: 'probe' }, `${theme.value} ${density.value}`);
  },
});

const LayerProbe = defineComponent({
  setup() {
    const target = useOverlayTarget();

    return () => h('span', { class: 'layer-probe' }, target.value);
  },
});

// jsdom has the element but not its modal behaviour.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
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

  it('takes over the theme class a boot script put on the page', () => {
    const root = document.documentElement;

    // themeScript ran before the app, with a dark system.
    root.dataset.theme = 'dark';
    root.classList.add('surface-dark');
    const wrapper = mount(CConfigProvider, { props: { theme: 'light' } });

    expect(root.classList.contains('surface-light')).toBe(true);
    expect(root.classList.contains('surface-dark')).toBe(false);

    wrapper.unmount();

    expect(root.classList.contains('surface-dark')).toBe(true);
    root.classList.remove('surface-dark');
    delete root.dataset.theme;
  });

  it('opens what floats out of a scoped subtree inside it', async () => {
    const wrapper = mount(CConfigProvider, {
      props: { target: 'self', theme: 'dark' },
      slots: {
        default: () =>
          h(CModal, { show: true, title: 'Remove bucket' }, () => 'Sure?'),
      },
      attachTo: document.body,
    });

    await flushPromises();

    const layer = wrapper.find('.c-config-provider__layer');

    expect(layer.find('dialog').exists()).toBe(true);
    wrapper.unmount();
  });

  it('paints a ground only for a theme of its own', () => {
    const themed = mount(CConfigProvider, {
      props: { target: 'self', theme: 'dark' },
    });
    const dense = mount(CConfigProvider, {
      props: { target: 'self', density: 'compact' },
    });

    expect(themed.classes()).toContain('c-config-provider--themed');
    expect(dense.classes()).not.toContain('c-config-provider--themed');
  });

  it('gives the page back its theme when it moves to its own element', async () => {
    document.documentElement.dataset.theme = 'light';

    const wrapper = mount(CConfigProvider, {
      props: { theme: 'dark' },
    });

    expect(document.documentElement.dataset.theme).toBe('dark');

    await wrapper.setProps({ target: 'self' });

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('surface-dark')).toBe(
      false,
    );
  });

  it('sends floating parts back to the body once switched to root', async () => {
    const wrapper = mount(CConfigProvider, {
      props: { target: 'self' },
      slots: { default: () => h(LayerProbe) },
      attachTo: document.body,
    });

    const scoped = document.querySelector('.layer-probe')?.textContent ?? '';

    expect(scoped).toMatch(/^#/);
    expect(document.querySelector(scoped)).not.toBeNull();

    await wrapper.setProps({ target: 'root' });
    expect(document.querySelector('.layer-probe')?.textContent).toBe('body');

    await wrapper.setProps({ target: 'self' });
    expect(document.querySelector('.layer-probe')?.textContent).toBe(scoped);
    wrapper.unmount();
  });
});
