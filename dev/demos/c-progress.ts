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
    'How far a job has got (a migration, a copy, a burn-in), or how much of a quota or a disk is used. `percentage` fills the bar and shows over it on the right; left out, the total is not known yet. `label` names the job or gives the reading, `#info` puts real numbers in place of the percentage. `processing` while a job runs, `color` once it ends, or for a reading from the app’s own thresholds; `steps` cuts the bar into one segment a step; `size` `xs`, `md` or `lg`.',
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
        'The percentage shows over the bar on the right. `processing` while the job runs: a wave moves over the fill, so a running job does not look stuck. `color` once it ends: `success` done, `warning` done with something to look at, `error` stopped. `show-percentage` off when the number is said elsewhere.',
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
      title: 'Dynamic',
      description:
        'The bar follows `percentage`: it moves smoothly to each new value. At 100 the job is done: `color="success"`, and `processing` goes.',
      items: [],
      live: { component: ProgressDynamic, source: progressDynamicSource },
    },
    {
      title: 'In steps',
      description:
        '`steps` cuts the bar into one segment a step, for a flow of a known number of stages: adding a cluster, an upgrade. `percentage` fills the nearest whole number of segments, so step 3 of 5 is `60`. A screen reader hears the step, “Step 3 of 5”, not the percentage; `step-label` says it in other words. `#info` writes the step over the bar; `color` colours the filled segments when the flow ends.',
      items: [],
      live: { component: ProgressSteps, source: progressStepsSource },
    },
    {
      title: 'Total not known',
      description:
        'Leave out `percentage` only while the total is not known: a sliver runs from end to end, and no number shows. Set it as soon as the total is known.',
      items: [
        {
          props: { label: 'Discovering buckets…' },
          label: 'no percentage',
          block: true,
        },
      ],
    },
    {
      title: 'Numbers, and what is left',
      description:
        '`#info` puts the real numbers in place of the percentage ("412 / 847 GiB"); `#note` under the bar says what is left. A quota is a value, not a job: never `processing`, `warning` when nearly full.',
      items: [],
      live: { component: ProgressJobs, source: progressJobsSource },
    },
    {
      title: 'Capacity in a table',
      description:
        'A reading, not a job: how much of each bucket’s quota is used. The bar has no thresholds: the app sets `color` from its own, here `warning` from 80% and `error` when full, and leaves it `neutral` below. `label` gives the numbers and names the bar; the default `md` fits a row. A screen reader hears the label, the percentage and the colour’s word, a job’s “Warning” and “Failed” unless `color-labels` gives a quota’s: “Nearly full”, “Full”. Never `processing`: nothing is running.',
      items: [],
      live: { component: ProgressCapacity, source: progressCapacitySource },
    },
    {
      title: 'Sizes',
      description:
        '`size`: `xs` (2 px) on the edge of a row, a card or a toast; `md` (the default) in a list of jobs or a table cell; `lg` (8 px) for a page’s main operation.',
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
        '`size="xs"` with `flush`: a thin bar along the bottom of a card, a row or a toast, its numbers in the card’s own text and its name in `aria-label`. It runs with `processing`, then turns `success` when the job ends.',
      items: [],
      live: { component: ProgressEdge, source: progressEdgeSource },
    },
  ],
};
