import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import CField from '../../CField/CField.vue';
import CRadio from '../../CRadio/CRadio.vue';
import CRadioGroup from '../CRadioGroup.vue';

function modes(modelValue: string | null, props: Record<string, unknown> = {}) {
  return mount(CRadioGroup, {
    props: { modelValue, ...props },
    slots: {
      default: () => [
        h(CRadio, { value: 'async' }, () => 'Async'),
        h(CRadio, { value: 'sync' }, () => 'Sync'),
        h(CRadio, { value: 'manual', disabled: true }, () => 'Manual'),
      ],
    },
  });
}

describe('CRadioGroup', () => {
  it('is a radio group of native radios sharing one name', () => {
    const wrapper = modes('async');
    const names = wrapper
      .findAll('input')
      .map((input) => input.attributes('name'));

    expect(wrapper.attributes('role')).toBe('radiogroup');
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBeTruthy();
  });

  it('checks the radio whose value it holds', () => {
    const inputs = modes('sync').findAll('input');

    expect((inputs[1].element as HTMLInputElement).checked).toBe(true);
    expect((inputs[0].element as HTMLInputElement).checked).toBe(false);
  });

  it('takes the value of the radio chosen', async () => {
    const wrapper = modes('async');

    await wrapper.findAll('input')[1].setValue(true);
    expect(wrapper.emitted('update:modelValue')).toEqual([['sync']]);
  });

  it('keeps a disabled radio off', () => {
    expect(
      modes(null).findAll('input')[2].attributes('disabled'),
    ).toBeDefined();
  });

  it('lays the radios out in a row', () => {
    expect(modes(null, { row: true }).classes()).toContain(
      'c-choice-group--row',
    );
  });

  it('is named by the field label, and carries its error', () => {
    const wrapper = mount(CField, {
      props: {
        label: 'Replication mode',
        error: 'Sync is unavailable between these two zones.',
        required: true,
      },
      slots: {
        default: () =>
          h(CRadioGroup, { modelValue: 'sync' }, () => [
            h(CRadio, { value: 'async' }, () => 'Async'),
            h(CRadio, { value: 'sync' }, () => 'Sync'),
          ]),
      },
    });
    const radiogroup = wrapper.find('[role="radiogroup"]');

    expect(radiogroup.attributes('aria-labelledby')).toBe(
      wrapper.find('.c-field__label').attributes('id'),
    );
    expect(radiogroup.attributes('aria-invalid')).toBe('true');
    expect(radiogroup.attributes('aria-required')).toBe('true');
    expect(wrapper.find('.c-radio--invalid').exists()).toBe(true);
  });
});
