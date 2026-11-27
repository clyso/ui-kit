import { mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import type { ChoiceValue } from '../../../types/choice';
import CCheckbox from '../../CCheckbox/CCheckbox.vue';
import CField from '../../CField/CField.vue';
import CCheckboxGroup from '../CCheckboxGroup.vue';

function group(modelValue: string[], props: Record<string, unknown> = {}) {
  const wrapper: ReturnType<typeof mount<typeof CCheckboxGroup>> = mount(
    CCheckboxGroup,
    {
      props: {
        modelValue,
        'onUpdate:modelValue': (value: ChoiceValue[]): void => {
          void wrapper.setProps({ modelValue: value });
        },
        ...props,
      },
      slots: {
        default: () => [
          h(CCheckbox, { value: 'mcb-prod' }, () => 'mcb-prod'),
          h(CCheckbox, { value: 'mcb-dr' }, () => 'mcb-dr'),
        ],
      },
    },
  );

  return wrapper;
}

describe('CCheckboxGroup', () => {
  it('ticks the boxes whose values it holds', () => {
    const inputs = group(['mcb-dr']).findAll('input');

    expect((inputs[0].element as HTMLInputElement).checked).toBe(false);
    expect((inputs[1].element as HTMLInputElement).checked).toBe(true);
  });

  it('adds and removes values as boxes are ticked', async () => {
    const wrapper = group(['mcb-dr']);
    const inputs = wrapper.findAll('input');

    await inputs[0].setValue(true);
    await inputs[1].setValue(false);
    expect(wrapper.emitted('update:modelValue')).toEqual([
      [['mcb-dr', 'mcb-prod']],
      [['mcb-prod']],
    ]);
  });

  it('turns every box off when disabled', () => {
    for (const input of group([], { disabled: true }).findAll('input')) {
      expect(input.attributes('disabled')).toBeDefined();
    }
  });

  it('is named by the field label, and gives no box the field id', async () => {
    const wrapper = mount(CField, {
      props: { label: 'Clusters' },
      slots: {
        default: () =>
          h(CCheckboxGroup, { modelValue: [] }, () => [
            h(CCheckbox, { value: 'a' }, () => 'a'),
            h(CCheckbox, { value: 'b' }, () => 'b'),
          ]),
      },
    });

    await nextTick();

    const label = wrapper.find('.c-field__label');

    expect(label.element.tagName).toBe('SPAN');
    expect(wrapper.find('[role="group"]').attributes('aria-labelledby')).toBe(
      label.attributes('id'),
    );
    expect(wrapper.findAll('input[id]')).toHaveLength(0);
  });
  it('takes a null v-model as nothing ticked', async () => {
    const wrapper = group(null as unknown as string[]);

    await wrapper.findAll('input')[0].setValue(true);

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['mcb-prod'],
    ]);
  });
});

describe('CCheckboxGroup required', () => {
  it('announces a required field on the group, as a radio group does', () => {
    const wrapper = mount(CField, {
      props: { label: 'Clusters', required: true },
      slots: {
        default: () =>
          h(CCheckboxGroup, { modelValue: [] }, () => [
            h(CCheckbox, { value: 'a' }, () => 'a'),
          ]),
      },
    });

    expect(wrapper.get('[role="group"]').attributes('aria-required')).toBe(
      'true',
    );
  });

  it('says nothing of required outside a required field', () => {
    expect(
      group([]).get('[role="group"]').attributes('aria-required'),
    ).toBeUndefined();
  });
});

describe('CCheckboxGroup readonly', () => {
  it('keeps every box in a read-only group as it is', async () => {
    const wrapper = mount(CCheckboxGroup, {
      props: { modelValue: ['read'], readonly: true, ariaLabel: 'Rights' },
      slots: {
        default: () => [
          h(CCheckbox, { value: 'read' }, () => 'Read'),
          h(CCheckbox, { value: 'write' }, () => 'Write'),
        ],
      },
    });
    const boxes = wrapper.findAll<HTMLInputElement>('input');

    boxes[1]!.element.click();
    await nextTick();

    expect(boxes[1]!.element.checked).toBe(false);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(boxes.map((box) => box.attributes('aria-readonly'))).toEqual([
      'true',
      'true',
    ]);
  });
});
