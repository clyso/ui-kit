import { CRadioGroup } from '../../src';
import ChoiceFields from './live/ChoiceFields.vue';
import choiceFieldsSource from './live/ChoiceFields.vue?raw';
import RadioScene from './live/RadioScene.vue';
import type { ComponentDemo } from '../types';

export const cRadioGroupDemo: ComponentDemo = {
  name: 'CRadioGroup',
  summary:
    "A radio group lets the user pick exactly one option out of a small set, with all the options visible at once. Use it for two to about six options that the user should compare before choosing. For more options, or for options that need no comparing, use `CSelect`. Put one `CRadio` for each option in the default slot; `v-model` holds the `value` of the chosen radio. The whole group is a single [[tab]] stop, and the arrow keys move the choice. Inside a `CField`, the field's label names the group.",
  component: CRadioGroup,
  scene: RadioScene,
  slotCode: `<CRadio value="async">Async replication</CRadio>
<CRadio value="sync">Sync replication</CRadio>
<CRadio value="manual">Manual</CRadio>`,
  playgroundProps: { modelValue: 'async', ariaLabel: 'Replication mode' },
  examples: [
    {
      title: 'Options in a row, inside a form field',
      description:
        'With `row`, the options stand side by side, which suits a few short ones. Choose Sync and press Start migration: the field shows an error, and the group, the label and the message all turn red.',
      items: [],
      live: { component: ChoiceFields, source: choiceFieldsSource },
    },
  ],
};
