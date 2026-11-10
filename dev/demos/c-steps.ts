import { CSteps } from '../../src';
import StepsWizard from './live/StepsWizard.vue';
import stepsWizardSource from './live/StepsWizard.vue?raw';
import type { ComponentDemo } from '../types';

export const cStepsDemo: ComponentDemo = {
  name: 'CSteps',
  summary:
    'Where a flow stands: done steps, the current one, the ones ahead. As Ant’s `Steps`, naive-ui’s `NSteps`, Element’s `el-steps` and the old kit’s `CSteps`: `steps` with a title and a description, `v-model:current` from 0, `status`, `vertical`. The design system calls it the stepper. For the steps of a running operation — running, failed, timed — use task steps instead.',
  component: CSteps,
  playgroundProps: {
    current: 1,
    steps: [
      {
        title: 'Connect source',
        description: 'Frankfurt, its endpoint and key',
      },
      { title: 'Scan buckets', description: '1,847 buckets' },
      { title: 'Map targets' },
      { title: 'Review' },
    ],
  },
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'A wizard, and a long flow',
      description:
        'Done steps carry a tick and fill the line after them; the current one a ring and a bold title. `status="error"` marks the current step failed. `clickable` makes the steps buttons that go to themselves — back to a step already done; the ones not reached yet are `disabled`. Horizontal for three to six steps: equal columns, titles wrap; a row too narrow for its steps (about 120 px each) stacks them. `vertical` for a long or detailed flow, on any screen.',
      items: [],
      live: { component: StepsWizard, source: stepsWizardSource },
    },
  ],
};
