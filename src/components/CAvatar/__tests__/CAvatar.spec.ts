import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import CDropdown from '../../CDropdown/CDropdown.vue';
import CAvatar from '../CAvatar.vue';

describe('CAvatar', () => {
  it('draws the initials, named by the name', () => {
    const wrapper = mount(CAvatar, { props: { name: 'Camila Ortega' } });

    expect(wrapper.text()).toBe('CO');
    expect(wrapper.attributes('role')).toBe('img');
    expect(wrapper.attributes('aria-label')).toBe('Camila Ortega');
    expect(wrapper.attributes('aria-hidden')).toBeUndefined();
    expect(wrapper.classes()).toContain('c-avatar--md');
  });

  it('is hidden when the name is written beside it', () => {
    const wrapper = mount(CAvatar, {
      props: { name: 'flux-cd', initials: 'FX', decorative: true },
    });

    expect(wrapper.text()).toBe('FX');
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('role')).toBeUndefined();
  });

  it('shows a picture, and the initials when it fails', async () => {
    const wrapper = mount(CAvatar, {
      props: { name: 'Anna Berg', src: '/anna.png', size: 'lg' },
    });
    const image = wrapper.get('img');

    expect(image.attributes('alt')).toBe('');
    expect(wrapper.classes()).toContain('c-avatar--lg');

    await image.trigger('error');

    expect(wrapper.find('img').exists()).toBe(false);
    expect(wrapper.text()).toBe('AB');

    await wrapper.setProps({ src: '/anna-2.png' });

    expect(wrapper.find('img').exists()).toBe(true);
  });

  it('warns when it has no name and is not decorative', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CAvatar, { props: { initials: 'XY' } });

    expect(warn.mock.calls.flat().join(' ')).toContain('CAvatar');
    warn.mockRestore();
  });

  it('treats a blank name as none', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(CAvatar, { props: { name: '   ' } });

    expect(wrapper.attributes('aria-label')).toBeUndefined();
    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.text()).toBe('');
    warn.mockRestore();
  });

  it('is a named button when clickable, even if decorative', async () => {
    const wrapper = mount(CAvatar, {
      props: { name: 'Camila Ortega', clickable: true, decorative: true },
    });

    expect(wrapper.element.tagName).toBe('BUTTON');
    expect(wrapper.attributes('type')).toBe('button');
    // Named by its text, the full name; the initials it shows are hidden.
    expect(wrapper.get('.c-visually-hidden').text()).toBe('Camila Ortega');
    expect(wrapper.attributes('aria-label')).toBeUndefined();
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('aria-hidden')).toBeUndefined();
    expect(wrapper.classes()).toContain('c-avatar--interactive');

    await wrapper.trigger('click');

    expect(wrapper.emitted('click')).toHaveLength(1);
  });

  it('is a link with href', () => {
    const wrapper = mount(CAvatar, {
      props: { name: 'flux-cd', shape: 'square', href: '/bots/flux-cd' },
    });

    expect(wrapper.element.tagName).toBe('A');
    expect(wrapper.attributes('href')).toBe('/bots/flux-cd');
    expect(wrapper.attributes('type')).toBeUndefined();
    expect(wrapper.get('.c-visually-hidden').text()).toBe('flux-cd');
    expect(wrapper.classes()).toContain('c-avatar--square');
  });

  it('warns when clickable without a name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    mount(CAvatar, {
      props: { initials: 'XY', clickable: true, decorative: true },
    });

    expect(warn.mock.calls.flat().join(' ')).toContain('clickable');
    warn.mockRestore();
  });

  it('opens a dropdown as its trigger', async () => {
    const wrapper = mount(
      {
        render: () =>
          h(
            CDropdown,
            {
              options: [{ key: 'out', label: 'Sign out' }],
              ariaLabel: 'Account',
            },
            () => h(CAvatar, { name: 'Camila Ortega', clickable: true }),
          ),
      },
      { attachTo: document.body },
    );
    const trigger = wrapper.get('button.c-avatar');

    expect(trigger.attributes('aria-haspopup')).toBe('menu');

    await trigger.trigger('click');

    expect(trigger.attributes('aria-expanded')).toBe('true');
    wrapper.unmount();
  });

  it('is round unless square', () => {
    const round = mount(CAvatar, { props: { name: 'Camila Ortega' } });
    const square = mount(CAvatar, {
      props: { name: 'Camila Ortega', shape: 'square' },
    });

    expect(round.classes()).not.toContain('c-avatar--square');
    expect(square.classes()).toContain('c-avatar--square');
  });

  it('shows a person glyph with no name and no initials', () => {
    const wrapper = mount(CAvatar);

    expect(wrapper.find('.c-avatar__letters').exists()).toBe(false);
    expect(wrapper.find('.c-avatar__icon').exists()).toBe(true);
  });
});
