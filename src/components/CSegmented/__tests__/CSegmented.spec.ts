import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, nextTick } from 'vue';
import CField from '../../CField/CField.vue';
import CSegmented from '../CSegmented.vue';

const RANGES = [
  { value: '1h', label: '1 h' },
  { value: '24h', label: '24 h' },
  { value: '7d', label: '7 d', disabled: true },
];

function mountBar(props: Record<string, unknown> = {}) {
  return mount(CSegmented, {
    props: { options: RANGES, modelValue: '24h', label: 'Range', ...props },
  });
}

describe('CSegmented', () => {
  it('is a radio group named by its label', () => {
    const wrapper = mountBar();

    expect(wrapper.attributes('role')).toBe('radiogroup');
    expect(wrapper.attributes('aria-label')).toBe('Range');
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(3);
  });

  it('checks the chosen option', () => {
    const wrapper = mountBar();
    const checked = wrapper
      .findAll<HTMLInputElement>('input')
      .filter((input) => input.element.checked)
      .map((input) => input.element.value);

    expect(checked).toEqual(['24h']);
  });

  it('chooses on change', async () => {
    const wrapper = mountBar();

    await wrapper.findAll('input')[0]!.trigger('change');
    expect(wrapper.emitted('update:modelValue')).toEqual([['1h']]);
  });

  it('shares one name, so the group is one Tab stop', () => {
    const wrapper = mountBar({ name: 'range' });
    const names = wrapper
      .findAll('input')
      .map((input) => input.attributes('name'));

    expect(new Set(names)).toEqual(new Set(['range']));
  });

  it('turns off one option or all of them', async () => {
    const wrapper = mountBar();
    const inputs = () => wrapper.findAll<HTMLInputElement>('input');

    expect(inputs().map((input) => input.element.disabled)).toEqual([
      false,
      false,
      true,
    ]);

    await wrapper.setProps({ disabled: true });
    expect(inputs().every((input) => input.element.disabled)).toBe(true);
  });

  it('keeps the label of an icon-only option for screen readers', () => {
    const wrapper = mount(CSegmented, {
      props: {
        modelValue: 'chart',
        label: 'View',
        options: [
          { value: 'chart', label: 'Chart', icon: 'activity', iconOnly: true },
          { value: 'table', label: 'Table', icon: 'grid', iconOnly: true },
        ],
      },
    });
    const item = wrapper.get('label');

    expect(item.attributes('title')).toBe('Chart');
    expect(item.text()).toBe('Chart');
  });

  it('is named by the field label', async () => {
    const wrapper = mount({
      render: () =>
        h(CField, { label: 'Notifications' }, () =>
          h(CSegmented, {
            options: RANGES,
            modelValue: '1h',
          }),
        ),
    });

    await nextTick();

    const group = wrapper.get('[role="radiogroup"]');
    const labelId = group.attributes('aria-labelledby');

    expect(wrapper.find(`#${labelId}`).text()).toContain('Notifications');
  });
});
