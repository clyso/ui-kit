import { CSwitch } from '../../src';
import ChoiceFields from './live/ChoiceFields.vue';
import choiceFieldsSource from './live/ChoiceFields.vue?raw';
import type { ComponentDemo } from '../types';

export const cSwitchDemo: ComponentDemo = {
  name: 'CSwitch',
  summary:
    'A switch turns a setting on or off, and the change takes effect at once, with no Save button. For a choice that is applied only when the user presses Save, use `CCheckbox`. Bind the state with `v-model` (`true` is on) and put the setting’s name in the default slot. [[space]] flips the switch.',
  component: CSwitch,
  children: 'TLS',
  playgroundProps: { modelValue: true },
  examples: [
    {
      title: 'States',
      description:
        'A switch can be on or off. A `disabled` switch still shows whether it is on. `invalid` marks a switch as wrong when it is outside a `CField`; inside a field, the field’s `error` does this.',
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
      title: 'In a form field',
      description:
        'The switch carries its own text, so the `CField` around it adds only the hint under it.',
      items: [],
      live: { component: ChoiceFields, source: choiceFieldsSource },
    },
  ],
};
