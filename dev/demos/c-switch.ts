import { CSwitch } from '../../src';
import ChoiceFields from './live/ChoiceFields.vue';
import choiceFieldsSource from './live/ChoiceFields.vue?raw';
import type { ComponentDemo } from '../types';

export const cSwitchDemo: ComponentDemo = {
  name: 'CSwitch',
  summary:
    'A setting that takes effect the moment it flips: no Save. A choice applied by a Save button is a `CCheckbox`. It is a real checkbox announced as a switch, so [[space]] flips it and [[enter]] is left to the form.',
  component: CSwitch,
  children: 'TLS',
  playgroundProps: { modelValue: true },
  examples: [
    {
      title: 'States',
      description:
        'On takes the accent. Disabled keeps its value legible: a switch that is on and cannot change still reads as on.',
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
