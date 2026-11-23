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
      title: 'A wizard',
      description:
        'The steps on top, the open step under them with Back and Next at its foot. Done steps carry a tick and fill the line after them; the current one a ring and a bold title. `clickable` makes the steps buttons back to a step already done; the ones not reached yet are `disabled`. The `#description` slot says under a done step what was chosen there. Horizontal for three to six steps; a row too narrow for its steps stacks them.',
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
        '`status="error"` marks the current step failed: red, and a screen reader hears it. Say why in its description, and give a way on: Retry.',
      items: [],
      live: { component: StepsError, source: stepsErrorSource },
    },
    {
      title: 'Following a long operation',
      description:
        'Not clickable: the steps only show how far a running upgrade has come. For steps that run, fail and time themselves, use task steps instead.',
      items: [],
      live: { component: StepsProgress, source: stepsProgressSource },
    },
  ],
};
