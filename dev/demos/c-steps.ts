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
    'Steps show the user where they are in a process of several stages: which steps are done, which one is current, and which are still ahead. Use them for a wizard (a form split into several screens) or to follow a long operation. Pass `items`, each with a `title` and an optional `description`. `v-model` is the index of the current step, counted from 0; the steps before it are done. Set `status="error"` when the current step has failed, and `vertical` to stack the steps on top of each other.',
  component: CSteps,
  playgroundProps: {
    modelValue: 1,
    items: [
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
      title: 'Wizard',
      description:
        'The steps are at the top, and the open step is below them, with Back and Next buttons at the bottom. With `clickable`, the steps become buttons, so the user can go back to a step that is already done; steps that have not been reached yet are marked `disabled`. The `#description` slot shows, under a done step, what was chosen there. Use the horizontal layout for three to six steps. When the row is too narrow for all its steps, they stack vertically.',
      items: [],
      live: { component: StepsWizard, source: stepsWizardSource },
    },
    {
      title: 'Vertical steps beside the content',
      description:
        'Use `vertical` for a long or detailed process. The steps run down the side, and the open step is shown beside them with its buttons below it. On a narrow screen, the content moves below the steps.',
      items: [],
      live: { component: StepsVertical, source: stepsVerticalSource },
    },
    {
      title: 'Failed step',
      description:
        '`status="error"` marks the current step as failed, both visually and for screen readers. Explain the reason in the step\'s description, and give the user a way forward, such as a Retry button.',
      items: [],
      live: { component: StepsError, source: stepsErrorSource },
    },
    {
      title: 'Progress of a long operation',
      description:
        'Without `clickable`, the steps only show how far a running operation, here an upgrade, has come. Move `v-model` to the next step each time a step finishes.',
      items: [],
      live: { component: StepsProgress, source: stepsProgressSource },
    },
  ],
};
