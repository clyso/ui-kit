import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CButton from '../CButton.vue';

describe('CButton and the attributes it is given', () => {
  it('keeps an aria-label and a title the app sets', () => {
    const text = mount(CButton, {
      attrs: { 'aria-label': 'Close dialog', title: 'Close' },
      slots: { default: () => 'Close' },
    });
    const icon = mount(CButton, {
      props: { icon: 'x' },
      attrs: { 'aria-label': 'Close' },
    });

    expect(text.attributes('aria-label')).toBe('Close dialog');
    expect(text.attributes('title')).toBe('Close');
    expect(icon.attributes('aria-label')).toBe('Close');
  });

  it('lets its own label win on an icon-only button', () => {
    const wrapper = mount(CButton, {
      props: { icon: 'x', label: 'Dismiss' },
      attrs: { 'aria-label': 'Close' },
    });

    expect(wrapper.attributes('aria-label')).toBe('Dismiss');
  });
});
