import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { SPINNER_SIZES } from '../../../types/spinner';
import CSpinner from '../CSpinner.vue';

describe('CSpinner', () => {
  it('is decorative without a label', () => {
    const wrapper = mount(CSpinner);

    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('aria-label')).toBeUndefined();
  });

  it('becomes a named status with a label', () => {
    const wrapper = mount(CSpinner, { props: { label: 'Loading clusters' } });

    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.attributes('aria-label')).toBe('Loading clusters');
    expect(wrapper.attributes('aria-hidden')).toBeUndefined();
  });

  it('is md by default', () => {
    const wrapper = mount(CSpinner);

    expect(wrapper.classes()).toContain('c-spinner--md');
  });

  it.each(SPINNER_SIZES)('renders size %s', (size) => {
    const wrapper = mount(CSpinner, { props: { size } });

    expect(wrapper.classes()).toContain(`c-spinner--${size}`);
  });

  it('is one circle on the 44-unit viewBox and never takes focus', () => {
    const wrapper = mount(CSpinner);

    expect(wrapper.attributes('viewBox')).toBe('0 0 44 44');
    expect(wrapper.attributes('focusable')).toBe('false');
    expect(wrapper.findAll('circle')).toHaveLength(1);
  });
});
