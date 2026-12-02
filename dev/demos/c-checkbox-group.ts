import { CCheckboxGroup } from '../../src';
import CheckboxGroupScene from './live/CheckboxGroupScene.vue';
import type { ComponentDemo } from '../types';

export const cCheckboxGroupDemo: ComponentDemo = {
  name: 'CCheckboxGroup',
  summary:
    "Boxes ticked together: `v-model` is the list of the ticked boxes' values, each `CCheckbox` gives its `value`. In a `CField`, the field's label names the group, its hint describes it and its error marks every box. Stacked by default; `row` puts the boxes side by side.",
  component: CCheckboxGroup,
  scene: CheckboxGroupScene,
  slotCode: `<CCheckbox value="frankfurt">Frankfurt</CCheckbox>
<CCheckbox value="lisbon">Lisbon</CCheckbox>
<CCheckbox value="oslo">Oslo</CCheckbox>`,
  playgroundProps: { modelValue: ['frankfurt'], ariaLabel: 'Clusters' },
  examples: [],
};
