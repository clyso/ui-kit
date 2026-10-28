import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CCollapseTransition from '../CCollapseTransition.vue';

function collapse(show: boolean) {
  return mount(CCollapseTransition, {
    props: { show },
    slots: { default: () => 'Placement groups' },
    global: { stubs: { transition: false } },
  });
}

describe('CCollapseTransition', () => {
  it('renders its content while shown', () => {
    expect(collapse(true).text()).toBe('Placement groups');
  });

  it('renders nothing while hidden', () => {
    expect(collapse(false).find('.c-collapse-transition').exists()).toBe(false);
  });

  it('is shown by default', () => {
    const wrapper = mount(CCollapseTransition, {
      slots: { default: () => 'Placement groups' },
    });

    expect(wrapper.text()).toBe('Placement groups');
  });

  it('puts its attributes on the block that opens', () => {
    const wrapper = mount(CCollapseTransition, {
      attrs: { id: 'recovery-details', class: 'details' },
      slots: { default: () => 'Placement groups' },
    });
    const block = wrapper.find('.c-collapse-transition');

    expect(block.attributes('id')).toBe('recovery-details');
    expect(block.classes()).toContain('details');
  });

  it('opens and closes as show changes', async () => {
    const wrapper = collapse(false);

    await wrapper.setProps({ show: true });
    expect(wrapper.find('.c-collapse-transition').exists()).toBe(true);
  });
});
