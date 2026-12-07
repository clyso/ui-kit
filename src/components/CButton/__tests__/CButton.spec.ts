import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h, type PropType } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { describe, expect, it, vi } from 'vitest';
import { provideButtonColor } from '../../../composables/useButtonColor';
import { BUTTON_SIZES } from '../../../types/button';
import type { Color } from '../../../types/color';
import CButton from '../CButton.vue';

const icon = '<svg viewBox="0 0 24 24"><path d="M4 12h16" /></svg>';

async function makeRouter() {
  const page = { render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: page },
      { path: '/clusters', component: page },
    ],
  });

  await router.push('/');
  await router.isReady();

  return router;
}

describe('CButton', () => {
  it('is a secondary md button of type button', () => {
    const wrapper = mount(CButton, { slots: { default: 'Save' } });

    expect(wrapper.element.tagName).toBe('BUTTON');
    expect(wrapper.text()).toBe('Save');
    expect(wrapper.classes()).toContain('c-button--secondary');
    expect(wrapper.classes()).toContain('c-button--md');
    expect(wrapper.attributes('type')).toBe('button');
  });

  it.each([
    ['solid', undefined, 'primary'],
    ['solid', 'error', 'danger'],
    ['outline', undefined, 'secondary'],
    ['outline', 'error', 'danger-outline'],
    ['soft', undefined, 'tertiary'],
    ['ghost', undefined, 'ghost'],
    ['link', undefined, 'link'],
    ['link', 'primary', 'link-accent'],
  ] as const)('draws variant %s with color %s', (variant, color, look) => {
    const wrapper = mount(CButton, {
      props: { variant, color },
      slots: { default: 'Go' },
    });

    expect(wrapper.classes()).toContain(`c-button--${look}`);
  });

  it('draws a pair the design system lacks in the variant’s colour, with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CButton, {
      props: { variant: 'outline', color: 'warning' },
      slots: { default: 'Go' },
    });

    expect(wrapper.classes()).toContain('c-button--secondary');
    expect(warn.mock.calls.flat().join(' ')).toContain('not drawn');
    warn.mockRestore();
  });

  it.each([
    ['soft', 'tertiary'],
    ['ghost', 'ghost'],
  ] as const)(
    'draws %s in a status colour as its own look in that colour',
    (variant, look) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

      for (const color of ['info', 'success', 'warning', 'error'] as const) {
        const wrapper = mount(CButton, {
          props: { variant, color },
          slots: { default: 'Retry' },
        });

        expect(wrapper.classes()).toContain(`c-button--${look}`);
        expect(wrapper.classes()).toContain(`c-button--color-${color}`);
        // A status's tint, not a destructive action: no cross.
        expect(wrapper.find('.c-button__marker').exists()).toBe(false);
      }

      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    },
  );

  describe('in a place that gives a colour', () => {
    const Place = defineComponent({
      props: { color: { type: String as PropType<Color>, required: true } },
      setup(props, { slots }) {
        provideButtonColor(() => props.color);

        return () => slots.default?.();
      },
    });

    const inPlace = (color: Color, button: Record<string, unknown>) =>
      mount(Place, {
        props: { color },
        slots: { default: () => h(CButton, button, () => 'Retry') },
      }).getComponent(CButton);

    it.each(['soft', 'ghost'] as const)('a %s button takes it', (variant) => {
      const button = inPlace('warning', { variant });

      expect(button.classes()).toContain('c-button--color-warning');
    });

    it('its own colour wins', () => {
      const button = inPlace('error', { variant: 'soft', color: 'neutral' });

      expect(button.classes()).toContain('c-button--tertiary');
      expect(button.classes().join(' ')).not.toContain('c-button--color-');
    });

    it('a solid, outline or link button keeps its own, with no warning', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

      for (const [variant, look] of [
        ['solid', 'primary'],
        ['outline', 'secondary'],
        ['link', 'link'],
      ] as const) {
        const button = inPlace('error', { variant });

        expect(button.classes()).toContain(`c-button--${look}`);
        expect(button.find('.c-button__marker').exists()).toBe(false);
      }

      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    });

    it('a neutral or primary place leaves it neutral', () => {
      for (const color of ['neutral', 'primary'] as const) {
        const button = inPlace(color, { variant: 'soft' });

        expect(button.classes()).toContain('c-button--tertiary');
        expect(button.classes().join(' ')).not.toContain('c-button--color-');
      }
    });
  });

  it.each(BUTTON_SIZES)('renders size %s', (size) => {
    const wrapper = mount(CButton, {
      props: { size },
      slots: { default: 'Go' },
    });

    expect(wrapper.classes()).toContain(`c-button--${size}`);
  });

  it('emits click', async () => {
    const wrapper = mount(CButton, { slots: { default: 'Save' } });

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('is disabled natively and emits nothing', async () => {
    const wrapper = mount(CButton, {
      props: { disabled: true },
      slots: { default: 'Save' },
    });

    await wrapper.trigger('click');

    expect(wrapper.attributes('disabled')).toBeDefined();
    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('while loading keeps its label, shows a spinner and emits nothing', async () => {
    const wrapper = mount(CButton, {
      props: { loading: true },
      slots: { default: 'Saving', icon },
    });

    await wrapper.trigger('click');

    expect(wrapper.text()).toBe('Saving');
    expect(wrapper.find('.c-spinner').exists()).toBe(true);
    expect(wrapper.find('path[d="M4 12h16"]').exists()).toBe(false);
    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(wrapper.attributes('aria-disabled')).toBe('true');
    expect(wrapper.attributes('disabled')).toBeUndefined();
    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('hides its icon from assistive technology', () => {
    const wrapper = mount(CButton, { slots: { default: 'Export', icon } });

    expect(wrapper.find('.c-button__icon').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('is icon-only with an empty default slot, named and titled by label', () => {
    const wrapper = mount(CButton, {
      props: { label: 'Export' },
      slots: { icon },
    });

    expect(wrapper.classes()).toContain('c-button--icon-only');
    expect(wrapper.attributes('aria-label')).toBe('Export');
    expect(wrapper.attributes('title')).toBe('Export');
  });

  it('does not put label on a button that shows text', () => {
    const wrapper = mount(CButton, {
      props: { label: 'Export' },
      slots: { default: 'Export all' },
    });

    expect(wrapper.classes()).not.toContain('c-button--icon-only');
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('shows label as its text with no icon and no default slot', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CButton, {
      props: { label: 'Add cluster', disclosure: 'down' },
    });

    expect(wrapper.text()).toBe('Add cluster');
    expect(wrapper.classes()).not.toContain('c-button--icon-only');
    // The text names it: no aria-label over it, no tooltip repeating it.
    expect(wrapper.attributes('aria-label')).toBeUndefined();
    expect(wrapper.attributes('title')).toBeUndefined();
    expect(wrapper.find('.c-button__disclosure').exists()).toBe(true);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('keeps label as the name of a button with an icon and no text', () => {
    const wrapper = mount(CButton, {
      props: { label: 'Export', icon: 'export' },
      slots: { default: '  ' },
    });

    expect(wrapper.text()).toBe('');
    expect(wrapper.classes()).toContain('c-button--icon-only');
    expect(wrapper.attributes('aria-label')).toBe('Export');
  });

  it('treats whitespace-only text as no label', () => {
    const wrapper = mount(CButton, {
      props: { label: 'Export' },
      slots: { default: '  ', icon },
    });

    expect(wrapper.classes()).toContain('c-button--icon-only');
  });

  it.each(['solid', 'outline'] as const)(
    '%s in error carries a hidden cross for HC when it has no icon of its own',
    (variant) => {
      const wrapper = mount(CButton, {
        props: { variant, color: 'error' },
        slots: { default: 'Delete' },
      });

      const marker = wrapper.find('.c-button__marker');

      expect(marker.exists()).toBe(true);
      expect(marker.html()).toContain('M6 6l12 12M18 6 6 18');
      expect(marker.find('svg').attributes('aria-hidden')).toBe('true');
    },
  );

  it('draws an icon of the set by name', () => {
    const wrapper = mount(CButton, {
      props: { icon: 'refresh' },
      slots: { default: 'Refresh' },
    });

    expect(wrapper.find('.c-button__icon .c-icon').exists()).toBe(true);
    expect(wrapper.find('.c-button__icon svg').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('prefers the icon slot over the icon prop', () => {
    const wrapper = mount(CButton, {
      props: { icon: 'refresh' },
      slots: { default: 'Refresh', icon },
    });

    expect(wrapper.find('path[d="M4 12h16"]').exists()).toBe(true);
    expect(wrapper.find('.c-icon').exists()).toBe(false);
  });

  it('replaces the named icon with the spinner while loading', () => {
    const wrapper = mount(CButton, {
      props: { icon: 'refresh', loading: true },
      slots: { default: 'Refresh' },
    });

    expect(wrapper.find('.c-spinner').exists()).toBe(true);
    expect(wrapper.find('.c-icon').exists()).toBe(false);
  });

  it('does not add the cross next to an icon of its own', () => {
    const wrapper = mount(CButton, {
      props: { variant: 'solid', color: 'error' },
      slots: { default: 'Delete', icon },
    });

    expect(wrapper.find('.c-button__marker').exists()).toBe(false);
  });

  it('does not add the cross next to a named icon either', () => {
    const wrapper = mount(CButton, {
      props: { variant: 'solid', color: 'error', icon: 'trash' },
      slots: { default: 'Delete' },
    });

    expect(wrapper.find('.c-button__marker').exists()).toBe(false);
  });

  it('passes type through', () => {
    const wrapper = mount(CButton, {
      props: { type: 'submit' },
      slots: { default: 'Send' },
    });

    expect(wrapper.attributes('type')).toBe('submit');
  });

  it('renders a RouterLink with to', async () => {
    const router = await makeRouter();
    const wrapper = mount(CButton, {
      props: { to: '/clusters' },
      slots: { default: 'Clusters' },
      global: { plugins: [router] },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('/clusters');
    expect(wrapper.attributes('type')).toBeUndefined();

    await wrapper.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/clusters');
  });

  it('does not navigate to a route while loading', async () => {
    const router = await makeRouter();
    const wrapper = mount(CButton, {
      props: { to: '/clusters', loading: true },
      slots: { default: 'Clusters' },
      global: { plugins: [router] },
    });

    await wrapper.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.path).toBe('/');
  });

  it('draws to as a plain link when no router is installed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CButton, {
      props: { to: '/clusters' },
      slots: { default: 'Clusters' },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('/clusters');
    expect(warn.mock.calls.flat().join(' ')).toContain('vue-router');
    warn.mockRestore();
  });

  it('warns of an icon-only button without a label', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CButton, { props: { icon: 'x' } });

    expect(warn.mock.calls.flat().join(' ')).toContain('`label`');
    warn.mockRestore();
  });

  it('renders an anchor with href', () => {
    const wrapper = mount(CButton, {
      props: { href: 'https://clyso.com' },
      slots: { default: 'Site' },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('https://clyso.com');
  });

  it('a disabled link is a disabled button: there is nowhere to go', async () => {
    const toLink = mount(CButton, {
      props: { to: '/clusters', disabled: true },
      slots: { default: 'Clusters' },
      global: { plugins: [await makeRouter()] },
    });
    const hrefLink = mount(CButton, {
      props: { href: 'https://clyso.com', disabled: true },
      slots: { default: 'Site' },
    });

    for (const wrapper of [toLink, hrefLink]) {
      expect(wrapper.element.tagName).toBe('BUTTON');
      expect(wrapper.attributes('disabled')).toBeDefined();
      expect(wrapper.attributes('href')).toBeUndefined();
    }
  });

  it('does not follow a link while loading', async () => {
    const wrapper = mount(CButton, {
      props: { href: 'https://clyso.com', loading: true },
      slots: { default: 'Site' },
    });
    const event = new MouseEvent('click', { cancelable: true });

    wrapper.element.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('turns its chevron as what it discloses opens', async () => {
    const wrapper = mount(CButton, {
      props: { variant: 'link', disclosure: 'down' },
      slots: { default: 'Show details' },
    });

    expect(wrapper.attributes('aria-expanded')).toBe('false');
    expect(wrapper.find('.c-button__disclosure--up').exists()).toBe(false);

    await wrapper.setProps({ disclosure: 'up' });

    expect(wrapper.attributes('aria-expanded')).toBe('true');
    expect(wrapper.find('.c-button__disclosure--up').exists()).toBe(true);
  });

  it('takes the text’s size as a link in a line, not with a size of its own', () => {
    const inText = mount(CButton, { props: { variant: 'link' } });
    const sized = mount(CButton, { props: { variant: 'link', size: 'sm' } });

    expect(inText.classes()).toContain('c-button--in-text');
    expect(sized.classes()).not.toContain('c-button--in-text');
  });
});
