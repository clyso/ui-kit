import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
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
  it('keeps the model chosen when the parent refuses the change', async () => {
    const wrapper = mount(CRadioGroup, {
      props: { modelValue: 'async', 'onUpdate:modelValue': () => undefined },
      slots: {
        default: () => [
          h(CRadio, { value: 'async' }, () => 'Async'),
          h(CRadio, { value: 'sync' }, () => 'Sync'),
        ],
      },
      attachTo: document.body,
    });
    const [async, sync] = wrapper
      .findAll('input')
      .map((input) => input.element as HTMLInputElement);

    sync.checked = true;
    sync.dispatchEvent(new Event('change'));
    await nextTick();
    await nextTick();

    expect(wrapper.emitted('update:modelValue')).toEqual([['sync']]);
    expect(async.checked).toBe(true);
    expect(sync.checked).toBe(false);
    wrapper.unmount();
  });

  it('keeps its own name in a field with no label', () => {
    const group = mount(CField, {
      props: { hint: 'How writes are acknowledged' },
      slots: {
        default: () =>
          h(CRadioGroup, { modelValue: null, ariaLabel: 'Mode' }, () => [
            h(CRadio, { value: 'async' }, () => 'Async'),
          ]),
      },
    }).find('[role="radiogroup"]');

    expect(group.attributes('aria-label')).toBe('Mode');
    expect(group.attributes('aria-labelledby')).toBeUndefined();
  });
});

describe('CRadioGroup readonly', () => {
  it('keeps the choice of a read-only group, its radios focusable', async () => {
    const wrapper = mount(CRadioGroup, {
      props: { modelValue: 'sync', readonly: true, ariaLabel: 'Mode' },
      slots: {
        default: () => [
          h(CRadio, { value: 'sync' }, () => 'Sync'),
          h(CRadio, { value: 'async' }, () => 'Async'),
        ],
      },
    });
    const radios = wrapper.findAll<HTMLInputElement>('input');

    radios[1]!.element.click();
    await nextTick();

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(radios[1]!.attributes('disabled')).toBeUndefined();
    expect(wrapper.get('[role="radiogroup"]').attributes('aria-readonly')).toBe(
      'true',
    );
  });

  it('keeps a radio read-only on its own', async () => {
    const wrapper = mount(CRadioGroup, {
      props: { modelValue: 'sync', ariaLabel: 'Mode' },
      slots: {
        default: () => [
          h(CRadio, { value: 'sync' }, () => 'Sync'),
          h(CRadio, { value: 'async', readonly: true }, () => 'Async'),
        ],
      },
    });
    const radios = wrapper.findAll<HTMLInputElement>('input');

    radios[1]!.element.click();
    await nextTick();

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });
});
