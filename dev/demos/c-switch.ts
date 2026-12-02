import { CSwitch } from '../../src';
import ChoiceFields from './live/ChoiceFields.vue';
import choiceFieldsSource from './live/ChoiceFields.vue?raw';
import type { ComponentDemo } from '../types';

export const cSwitchDemo: ComponentDemo = {
  name: 'CSwitch',
  summary:
    'A setting that takes effect the moment it flips: no Save. A choice applied by a Save button is a `CCheckbox`. `v-model` is on or off; [[space]] flips it.',
  component: CSwitch,
  children: 'TLS',
  playgroundProps: { modelValue: true },
  examples: [
    {
      title: 'States',
      description:
        'On, off, `disabled` (still reads as on or off), and `invalid` for a switch outside a field.',
      alignTop: true,
      items: [
        { props: { modelValue: true }, children: 'TLS', label: 'on' },
        { children: 'Compression', label: 'off' },
        { props: { disabled: true }, children: 'Disabled', label: 'disabled' },
        {
          props: { modelValue: true, disabled: true },
          children: 'Disabled, on',
          label: 'disabled, on',
        },
        {
          props: { invalid: true },
          children: 'Replication',
          label: 'invalid',
        },
      ],
    },
    {
      title: 'In a field',
      description:
        'The switch carries its own text; the field adds the description under it.',
      items: [],
      live: { component: ChoiceFields, source: choiceFieldsSource },
    },
  ],
};
