import { CCheckboxGroup } from '../../src';
import CheckboxGroupScene from './live/CheckboxGroupScene.vue';
import type { ComponentDemo } from '../types';

export const cCheckboxGroupDemo: ComponentDemo = {
  name: 'CCheckboxGroup',
  summary:
    "Boxes ticked together: `v-model` is the list of the ticked boxes' values, each `CCheckbox` gives its `value`. In a `CField`, the field's label names the group, its hint describes it and its error marks every box. Stacked by default; `row` puts the boxes side by side.",
  component: CCheckboxGroup,
  scene: CheckboxGroupScene,
  slotCode: `<CCheckbox value="mcb-prod">mcb-prod</CCheckbox>
<CCheckbox value="mcb-dr">mcb-dr</CCheckbox>
<CCheckbox value="lab-1">lab-1</CCheckbox>`,
  playgroundProps: { modelValue: ['mcb-prod'], label: 'Clusters' },
  examples: [],
};
