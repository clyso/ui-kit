import { CCheckboxGroup } from '../../src';
import CheckboxGroupScene from './live/CheckboxGroupScene.vue';
import type { ComponentDemo } from '../types';

export const cCheckboxGroupDemo: ComponentDemo = {
  name: 'CCheckboxGroup',
  summary:
    "A checkbox group collects several checkboxes into one list, so the user can tick any number of options. Put one `CCheckbox` with a `value` for each option in the default slot; the group's `v-model` holds the list of the ticked values. Inside a `CField`, the field's label names the group, its hint describes the group, and its error marks every box. The boxes stand one under another; `row` places them side by side.",
  component: CCheckboxGroup,
  scene: CheckboxGroupScene,
  slotCode: `<CCheckbox value="frankfurt">Frankfurt</CCheckbox>
<CCheckbox value="lisbon">Lisbon</CCheckbox>
<CCheckbox value="oslo">Oslo</CCheckbox>`,
  playgroundProps: { modelValue: ['frankfurt'], ariaLabel: 'Clusters' },
  examples: [],
};
