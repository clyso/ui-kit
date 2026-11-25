import { CProgress } from '../../src';
import ProgressJobs from './live/ProgressJobs.vue';
import progressJobsSource from './live/ProgressJobs.vue?raw';
import ProgressEdge from './live/ProgressEdge.vue';
import progressEdgeSource from './live/ProgressEdge.vue?raw';
import type { ComponentDemo } from '../types';

export const cProgressDemo: ComponentDemo = {
  name: 'CProgress',
  summary:
    'How far a job has got: a migration, a quota filling, a burn-in. Set `percentage` (left out while the total is unknown), `label` over the bar and the raw numbers in `#info` — a bar alone says only “some”. `processing` while it runs, `type` for how it ended, `size` `xs`, `md` or `lg`.',
  component: CProgress,
  playgroundProps: { percentage: 48, label: 'Migrating Production → Backup' },
  playgroundStyle: 'width: 360px',
  examples: [
    {
      title: 'Jobs',
      description:
        '`label` over the bar on the left, the numbers in `#info` on the right, what is left in `#note` under it. Leave out `percentage` only when the total is truly not known: a sliver runs. `processing` while data moves, so a live transfer looks different from a stalled one. Set `type` to the outcome once the job ends, not while it runs. `lg` for a page’s main operation.',
      items: [],
      live: { component: ProgressJobs, source: progressJobsSource },
    },
    {
      title: 'Sizes',
      description:
        '`size`: `xs` (2 px) on the edge of a row, a card or a toast; `md` (the default) in a list of jobs; `lg` (8 px) for a page’s main operation.',
      items: [
        {
          props: { size: 'xs', percentage: 64, label: 'Rebalancing rbd-ssd' },
          label: 'xs',
          block: true,
        },
        {
          props: { size: 'md', percentage: 64, label: 'Rebalancing rbd-ssd' },
          label: 'md',
          block: true,
        },
        {
          props: { size: 'lg', percentage: 64, label: 'Rebalancing rbd-ssd' },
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
