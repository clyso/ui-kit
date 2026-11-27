import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CBadge from '../CBadge.vue';

function mountBadge(props: Record<string, unknown> = {}) {
  return mount(CBadge, {
    props,
    slots: { default: '<button>Alerts</button>' },
  });
}

describe('CBadge', () => {
  it('pins the count to what it wraps', () => {
    const wrapper = mountBadge({ value: 3 });

    expect(wrapper.find('button').exists()).toBe(true);
    expect(wrapper.get('.c-badge__mark').text()).toBe('3');
  });

  it('caps the count at max', () => {
    expect(mountBadge({ value: 128 }).get('.c-badge__mark').text()).toBe('99+');
    expect(mountBadge({ value: 12, max: 9 }).get('.c-badge__mark').text()).toBe(
      '9+',
    );
  });

  it('hides at 0 unless showZero, and with no value', () => {
    expect(mountBadge({ value: 0 }).find('.c-badge__mark').exists()).toBe(
      false,
    );
    expect(mountBadge().find('.c-badge__mark').exists()).toBe(false);
    expect(
      mountBadge({ value: 0, showZero: true }).get('.c-badge__mark').text(),
    ).toBe('0');
  });

  it('is a dot with no number', () => {
    const mark = mountBadge({ dot: true, value: 5 }).get('.c-badge__mark');

    expect(mark.classes()).toContain('c-badge__mark--dot');
    expect(mark.text()).toBe('');
  });

  it('is error by default and takes a color', () => {
    expect(mountBadge({ value: 1 }).get('.c-badge__mark').classes()).toContain(
      'c-badge__mark--error',
    );
    expect(
      mountBadge({ value: 1, color: 'neutral' })
        .get('.c-badge__mark')
        .classes(),
    ).toContain('c-badge__mark--neutral');
  });

  it('is hidden from screen readers', () => {
    expect(
      mountBadge({ value: 3 }).get('.c-badge__mark').attributes('aria-hidden'),
    ).toBe('true');
  });

  it('stands in the line when it wraps nothing', () => {
    const wrapper = mount(CBadge, { props: { dot: true, color: 'success' } });

    expect(wrapper.classes()).toContain('c-badge--inline');
    expect(wrapper.find('.c-badge__mark').exists()).toBe(true);
  });

  it('is pinned when it wraps something', () => {
    expect(mountBadge({ value: 3 }).classes()).not.toContain('c-badge--inline');
  });

  it('shows nothing for a value that is not a finite number', () => {
    expect(mountBadge({ value: NaN }).find('.c-badge__mark').exists()).toBe(
      false,
    );
    expect(
      mountBadge({ value: Infinity }).find('.c-badge__mark').exists(),
    ).toBe(false);
  });
});
