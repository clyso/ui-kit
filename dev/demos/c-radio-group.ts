import { CRadioGroup } from '../../src';
import ChoiceFields from './live/ChoiceFields.vue';
import choiceFieldsSource from './live/ChoiceFields.vue?raw';
import RadioScene from './live/RadioScene.vue';
import type { ComponentDemo } from '../types';

export const cRadioGroupDemo: ComponentDemo = {
  name: 'CRadioGroup',
  summary:
    "One choice of a few, all shown. `v-model` is the chosen radio's `value`. The group is one [[tab]] stop and the arrow keys move the choice. In a `CField`, the field's label names the group. For more than about six options, or options that need no comparing, use `CSelect`.",
  component: CRadioGroup,
  scene: RadioScene,
  slotCode: `<CRadio value="async">Async replication</CRadio>
<CRadio value="sync">Sync replication</CRadio>
<CRadio value="manual">Manual</CRadio>`,
  playgroundProps: { modelValue: 'async', ariaLabel: 'Replication mode' },
  examples: [
    {
      title: 'In a field, side by side',
      description:
        "`row` for three short options. Choose Sync and press Start migration: the field's error marks the group, its label and its message.",
      items: [],
      live: { component: ChoiceFields, source: choiceFieldsSource },
    },
  ],
};
