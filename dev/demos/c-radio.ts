import { CRadio } from '../../src';
import OneRadioScene from './live/OneRadioScene.vue';
import type { ComponentDemo } from '../types';

export const cRadioDemo: ComponentDemo = {
  name: 'CRadio',
  summary:
    'One option of a `CRadioGroup`: `value` is what the group’s `v-model` gets when it is chosen, the default slot its text. It only works inside a group. The props below set the middle one, Sync.',
  component: CRadio,
  scene: OneRadioScene,
  children: 'Sync replication',
  playgroundProps: { value: 'sync' },
  examples: [],
};
