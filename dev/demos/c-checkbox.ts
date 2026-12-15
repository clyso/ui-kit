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
    'A checkbox lets the user turn one option on or off. Use it for a choice that takes effect only when the user presses a Save button, or for one of several options that can all be on at once. For a setting that takes effect right away, use `CSwitch`. Bind the ticked state with `v-model`; to collect several boxes into one list, put them in a `CCheckboxGroup`. The box carries its own text, so a `CField` around it adds only a hint and an error. [[space]] ticks and unticks the box; [[enter]] does not tick it and stays free to submit the form.',
  component: CCheckbox,
  children: 'Enable replication',
  examples: [
    {
      title: 'States',
      description:
        'A box can be off, on or indeterminate. Indeterminate means “some of the items below are on” and is drawn as a dash. A `disabled` box still shows whether it is ticked. `invalid` marks a box as wrong when it is outside a `CField`; inside a field, the field’s `error` does this.',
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
        'A box above a list ticks or unticks the whole list. While only part of the list is ticked, the box is indeterminate. The list itself is a `CCheckboxGroup`.',
      items: [],
      live: { component: SelectAll, source: selectAllSource },
    },
    {
      title: 'In a form',
      description:
        'A checkbox, a radio group and a switch, each in its own `CField`. Press Start migration while the box is unticked: every field with a problem shows its message under its control.',
      items: [],
      live: { component: ChoiceFields, source: choiceFieldsSource },
    },
    {
      title: 'Selecting rows',
      description:
        'Each row’s box has no text of its own: the row’s name stands beside it, outside the box. Give such a box an `aria-label`, such as “Select mcb-dr”, so that a screen reader says which row it ticks.',
      items: [],
      live: { component: RowSelect, source: rowSelectSource },
    },
  ],
};
