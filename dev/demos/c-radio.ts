import { CRadio } from '../../src';
import OneRadioScene from './live/OneRadioScene.vue';
import type { ComponentDemo } from '../types';

export const cRadioDemo: ComponentDemo = {
  name: 'CRadio',
  summary:
    'One option of a `CRadioGroup`: a circle and its text. It only works inside a group, which holds the choice. The props below set the middle one, Sync.',
  component: CRadio,
  scene: OneRadioScene,
  children: 'Sync replication',
  playgroundProps: { value: 'sync' },
  examples: [],
};
