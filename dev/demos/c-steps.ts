import { CSteps } from '../../src';
import StepsError from './live/StepsError.vue';
import stepsErrorSource from './live/StepsError.vue?raw';
import StepsProgress from './live/StepsProgress.vue';
import stepsProgressSource from './live/StepsProgress.vue?raw';
import StepsVertical from './live/StepsVertical.vue';
import stepsVerticalSource from './live/StepsVertical.vue?raw';
import StepsWizard from './live/StepsWizard.vue';
import stepsWizardSource from './live/StepsWizard.vue?raw';
import type { ComponentDemo } from '../types';

export const cStepsDemo: ComponentDemo = {
  name: 'CSteps',
  summary:
    'Where a flow stands: done steps, the current one, the ones ahead. Pass `steps`, each with a title and a description; `v-model:current` counts from 0. `status` marks how the current step stands, `vertical` puts the steps down the side.',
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
      title: 'A wizard',
      description:
        'The steps on top, the open step under them with Back and Next at its foot. `clickable` makes the steps buttons back to a step already done; the ones not reached yet are `disabled`. The `#description` slot says under a done step what was chosen there. Horizontal for three to six steps; a row too narrow for its steps stacks them.',
      items: [],
      live: { component: StepsWizard, source: stepsWizardSource },
    },
    {
      title: 'Vertical, beside its content',
      description:
        '`vertical` for a long or detailed flow: the steps down the side, the open step beside them, its actions under it. A narrow screen puts the content under the steps.',
      items: [],
      live: { component: StepsVertical, source: stepsVerticalSource },
    },
    {
      title: 'A step that failed',
      description:
        '`status="error"` marks the current step failed, for the eye and for a screen reader. Say why in its description, and give a way on: Retry.',
      items: [],
      live: { component: StepsError, source: stepsErrorSource },
    },
    {
      title: 'Following a long operation',
      description:
        'Without `clickable`, the steps only show how far a running upgrade has come: move `current` as each step ends.',
      items: [],
      live: { component: StepsProgress, source: stepsProgressSource },
    },
  ],
};
