import { CProgress } from '../../src';
import ProgressDynamic from './live/ProgressDynamic.vue';
import progressDynamicSource from './live/ProgressDynamic.vue?raw';
import ProgressJobs from './live/ProgressJobs.vue';
import progressJobsSource from './live/ProgressJobs.vue?raw';
import ProgressEdge from './live/ProgressEdge.vue';
import progressEdgeSource from './live/ProgressEdge.vue?raw';
import ProgressCapacity from './live/ProgressCapacity.vue';
import progressCapacitySource from './live/ProgressCapacity.vue?raw';
import ProgressSteps from './live/ProgressSteps.vue';
import progressStepsSource from './live/ProgressSteps.vue?raw';
import type { ComponentDemo } from '../types';

export const cProgressDemo: ComponentDemo = {
  name: 'CProgress',
  summary:
    'A progress bar shows how far a job has got (a migration, a copy, a burn-in test), or how much of a quota or a disk is used. `percentage` (0–100) fills the bar, and the number shows over the bar on the right; leave it out while the total is not known yet. `label` names the job or gives the reading, and the `#info` slot shows real numbers instead of the percentage. Set `processing` while a job runs, and `color` when it ends or when a reading crosses the app’s own thresholds. `steps` splits the bar into one segment per step, and `size` is `xs`, `md` or `lg`.',
  component: CProgress,
  playgroundProps: {
    percentage: 48,
    label: 'Migrating Production → Backup',
    processing: true,
  },
  playgroundStyle: 'width: min(420px, 100%)',
  examples: [
    {
      title: 'Basic',
      description:
        'The percentage shows over the bar on the right. While the job runs, set `processing`: a wave moves over the filled part, so a running job does not look stuck. When it ends, set `color`: `success` when it is done, `warning` when it is done but something needs a look, and `error` when it stopped. Turn `show-percentage` off when the number is shown elsewhere.',
      items: [
        {
          props: { percentage: 30, label: 'Copying objects' },
          label: 'percentage',
          block: true,
        },
        {
          props: { percentage: 50, label: 'Copying objects', processing: true },
          label: 'processing · running',
          block: true,
        },
        {
          props: {
            percentage: 100,
            label: 'Copying objects',
            color: 'success',
          },
          label: 'color="success" · done',
          block: true,
        },
        {
          props: {
            percentage: 100,
            label: 'Copying objects',
            color: 'warning',
          },
          label: 'color="warning" · done, something to look at',
          block: true,
        },
        {
          props: { percentage: 70, label: 'Copying objects', color: 'error' },
          label: 'color="error" · stopped',
          block: true,
        },
        {
          props: {
            percentage: 50,
            label: 'Copying objects',
            showPercentage: false,
          },
          label: 'show-percentage="false"',
          block: true,
        },
      ],
    },
    {
      title: 'Live progress',
      description:
        'The bar follows `percentage` and moves smoothly to each new value. At 100 the job is done: set `color="success"` and remove `processing`.',
      items: [],
      live: { component: ProgressDynamic, source: progressDynamicSource },
    },
    {
      title: 'In steps',
      description:
        '`steps` splits the bar into one segment per step, for a flow with a known number of stages, such as adding a cluster or an upgrade. `percentage` fills the nearest whole number of segments, so step 3 of 5 is `60`. A screen reader hears the step (“Step 3 of 5”) instead of the percentage; `step-label` lets you word it differently. The `#info` slot can write the step over the bar, and `color` colours the filled segments when the flow ends.',
      items: [],
      live: { component: ProgressSteps, source: progressStepsSource },
    },
    {
      title: 'Unknown total',
      description:
        'Leave out `percentage` only while the total is not known: a short sliver runs from end to end, and no number shows. Set `percentage` as soon as the total is known.',
      items: [
        {
          props: { label: 'Discovering buckets…' },
          label: 'no percentage',
          block: true,
        },
      ],
    },
    {
      title: 'Real numbers and time left',
      description:
        'The `#info` slot shows the real numbers instead of the percentage ("412 / 847 GiB"), and the `#note` slot under the bar says what is left. A quota is a value, not a job: never set `processing` on it, and set `warning` when it is nearly full.',
      items: [],
      live: { component: ProgressJobs, source: progressJobsSource },
    },
    {
      title: 'Capacity in a table',
      description:
        'Here the bar shows a reading, not a job: how much of each bucket’s quota is used. The bar has no thresholds of its own. The app sets `color` from its own thresholds, here `warning` from 80% and `error` when full, and leaves it `neutral` below that. `label` gives the numbers and names the bar, and the default size `md` fits a table row. A screen reader hears the label, the percentage and a word for the colour. By default these are a job’s words, “Warning” and “Failed”; `color-labels` sets a quota’s words instead: “Nearly full”, “Full”. Never set `processing` here, because nothing is running.',
      items: [],
      live: { component: ProgressCapacity, source: progressCapacitySource },
    },
    {
      title: 'Sizes',
      description:
        'Use `size="xs"` (2 px) on the edge of a row, a card or a toast, `md` (the default) in a list of jobs or a table cell, and `lg` (8 px) for the main operation of a page.',
      items: [
        {
          props: {
            size: 'xs',
            percentage: 64,
            label: 'Rebalancing rbd-ssd',
            processing: true,
          },
          label: 'xs',
          block: true,
        },
        {
          props: {
            size: 'md',
            percentage: 64,
            label: 'Rebalancing rbd-ssd',
            processing: true,
          },
          label: 'md',
          block: true,
        },
        {
          props: {
            size: 'lg',
            percentage: 64,
            label: 'Rebalancing rbd-ssd',
            processing: true,
          },
          label: 'lg',
          block: true,
        },
      ],
    },
    {
      title: 'On the edge of a card',
      description:
        '`size="xs"` with `flush` makes a thin bar along the bottom of a card, a row or a toast. Show its numbers in the card’s own text and give it a name with `aria-label`. Here it runs with `processing` and turns `success` when the job ends.',
      items: [],
      live: { component: ProgressEdge, source: progressEdgeSource },
    },
  ],
};
