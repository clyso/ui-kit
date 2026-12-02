import { CCheckbox } from '../../src';
import ChoiceFields from './live/ChoiceFields.vue';
import choiceFieldsSource from './live/ChoiceFields.vue?raw';
import RowSelect from './live/RowSelect.vue';
import rowSelectSource from './live/RowSelect.vue?raw';
import SelectAll from './live/SelectAll.vue';
import selectAllSource from './live/SelectAll.vue?raw';
import type { ComponentDemo } from '../types';

export const cCheckboxDemo: ComponentDemo = {
  name: 'CCheckbox',
  summary:
    'A choice applied by a Save button, or one of several that can all be on. A setting that takes effect at once is a `CSwitch`. The box carries its own label, so a field around it adds only a description and an error. [[space]] ticks it; [[enter]] is left to submit the form.',
  component: CCheckbox,
  children: 'Enable replication',
  examples: [
    {
      title: 'States',
      description:
        '`indeterminate` is a third value: "some of the children are on". A `disabled` box still shows whether it is ticked. `invalid` marks a box outside a `CField`; inside one, the field’s `error` does it.',
      alignTop: true,
      items: [
        { children: 'Enable replication', label: 'off' },
        { props: { modelValue: true }, children: 'Audit logging', label: 'on' },
        {
          props: { indeterminate: true },
          children: 'Buckets — 3 of 7',
          label: 'indeterminate',
        },
        { props: { disabled: true }, children: 'Disabled', label: 'disabled' },
        {
          props: { modelValue: true, disabled: true },
          children: 'Disabled, on',
          label: 'disabled, on',
        },
        {
          props: { modelValue: true, invalid: true },
          children: 'Replicate metadata',
          label: 'invalid',
        },
      ],
    },
    {
      title: 'Select all',
      description:
        'A box over a list: indeterminate while part of the list is ticked, and ticking it ticks the whole list. The list is a `CCheckboxGroup`.',
      items: [],
      live: { component: SelectAll, source: selectAllSource },
    },
    {
      title: 'In a form',
      description:
        'A checkbox, a radio group and a switch in their fields. Press Start migration with the box unticked: each `CField` says what is wrong under its control.',
      items: [],
      live: { component: ChoiceFields, source: choiceFieldsSource },
    },
    {
      title: 'Selecting rows',
      description:
        'A box with the row\'s name beside it but not in it: the box gets an `aria-label` ("Select mcb-dr") so a screen reader says which row it ticks.',
      items: [],
      live: { component: RowSelect, source: rowSelectSource },
    },
  ],
};
