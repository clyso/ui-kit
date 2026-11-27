import { CProgress } from '../../src';
import ProgressDynamic from './live/ProgressDynamic.vue';
import progressDynamicSource from './live/ProgressDynamic.vue?raw';
import ProgressJobs from './live/ProgressJobs.vue';
import progressJobsSource from './live/ProgressJobs.vue?raw';
import ProgressEdge from './live/ProgressEdge.vue';
import progressEdgeSource from './live/ProgressEdge.vue?raw';
import type { ComponentDemo } from '../types';

export const cProgressDemo: ComponentDemo = {
  name: 'CProgress',
  summary:
    'How far a job has got: a migration, a copy, a burn-in. `percentage` fills the bar and shows over it on the right; left out, the total is not known yet. `label` names the job, `#info` puts real numbers in place of the percentage. `processing` while it runs, `color` once it ends, `size` `xs`, `md` or `lg`.',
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
      title: 'Sizes',
      description:
        '`size`: `xs` (2 px) on the edge of a row, a card or a toast; `md` (the default) in a list of jobs; `lg` (8 px) for a page’s main operation.',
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
