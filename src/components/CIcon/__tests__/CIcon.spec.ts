import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { ICONS } from '../../../icons/icons';
import { ICON_NAMES, registerIcons } from '../../../icons/registry';
import type { IconName } from '../../../icons/registry';
import { ICON_SIZES } from '../../../types/icon';
import CIcon from '../CIcon.vue';

describe('CIcon', () => {
  it('draws the named icon of the set on the 24-unit grid', () => {
    const wrapper = mount(CIcon, { props: { name: 'x' } });

    expect(wrapper.attributes('viewBox')).toBe('0 0 24 24');
    expect(wrapper.html()).toContain('M6 6l12 12M18 6 6 18');
  });

  it('is decorative without a label', () => {
    const wrapper = mount(CIcon, { props: { name: 'info' } });

    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('focusable')).toBe('false');
  });

  it('is a named image with a label', () => {
    const wrapper = mount(CIcon, {
      props: { name: 'warning', ariaLabel: 'Warning' },
    });

    expect(wrapper.attributes('role')).toBe('img');
    expect(wrapper.attributes('aria-label')).toBe('Warning');
    expect(wrapper.attributes('aria-hidden')).toBeUndefined();
  });

  it('is md by default', () => {
    expect(mount(CIcon, { props: { name: 'x' } }).classes()).toContain(
      'c-icon--md',
    );
  });

  it.each(ICON_SIZES)('renders size %s', (size) => {
    const wrapper = mount(CIcon, { props: { name: 'x', size } });

    expect(wrapper.classes()).toContain(`c-icon--${size}`);
  });

  it('knows every icon of the design-system sprite', () => {
    expect(ICON_NAMES.length).toBeGreaterThan(0);

    for (const name of ICON_NAMES) {
      expect(ICONS[name]).toMatch(/^<(path|circle|rect|ellipse)/);
    }
  });

  it('draws an icon the application registered', () => {
    registerIcons({
      'test-square': '<rect x="4" y="4" width="16" height="16"></rect>',
    } as Partial<Record<IconName, string>>);

    const wrapper = mount(CIcon, {
      props: { name: 'test-square' as IconName },
    });

    expect(wrapper.find('rect').attributes('width')).toBe('16');
  });
});
