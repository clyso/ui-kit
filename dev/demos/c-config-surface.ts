import { CConfigSurface } from '../../src';
import ConfigScene from './live/ConfigScene.vue';
import type { ComponentDemo } from '../types';

export const cConfigSurfaceDemo: ComponentDemo = {
  name: 'CConfigSurface',
  summary:
    'A settings surface whose form is a view of its YAML. Form, YAML and Diff in one switch; Apply writes the YAML the form stands for, after the diff against what is applied. When the cluster has drifted from Git the form turns read-only until the operator adopts the live values or reconciles.',
  component: CConfigSurface,
  scene: ConfigScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: {
    file: 'replication/frankfurt__stockholm.yaml',
    source: 'synced · infra/clyso/replication',
    driftNote: 'Found 4 min ago · last reconcile 13:00 UTC',
  },
  examples: [],
};
