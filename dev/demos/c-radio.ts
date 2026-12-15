import { CRadio } from '../../src';
import OneRadioScene from './live/OneRadioScene.vue';
import type { ComponentDemo } from '../types';

export const cRadioDemo: ComponentDemo = {
  name: 'CRadio',
  summary:
    'A radio button is one option of a `CRadioGroup`, the control that lets the user pick exactly one option out of a small set. Use `CRadio` only inside a `CRadioGroup`: on its own it cannot be chosen. Set `value` to what the group’s `v-model` receives when the user chooses this option. Put the option’s text in the default slot, or pass plain text in `label`.',
  component: CRadio,
  scene: OneRadioScene,
  children: 'Sync replication',
  playgroundProps: { value: 'sync' },
  examples: [],
};
