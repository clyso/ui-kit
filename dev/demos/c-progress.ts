import { CProgress } from '../../src';
import ProgressJobs from './live/ProgressJobs.vue';
import progressJobsSource from './live/ProgressJobs.vue?raw';
import type { ComponentDemo } from '../types';

export const cProgressDemo: ComponentDemo = {
  name: 'CProgress',
  summary:
    'How far a job has got: a migration, a quota filling, a burn-in. One bar in three heights, as naive-ui’s `NProgress`, Ant’s `Progress` and Element’s `el-progress`: `percentage`, `type`, `processing`. Always with the raw numbers beside it — a bar alone says only “some”.',
  component: CProgress,
  playgroundProps: { percentage: 48, label: 'Migrating Production → Backup' },
  playgroundStyle: 'width: 360px',
  examples: [
    {
      title: 'Jobs',
      description:
        '`label` over the bar on the left, the numbers in `#info` on the right, what is left in `#note` under it. No `percentage`: the total is not known, a sliver runs, and a screen reader hears busy, not zero — only when it truly is not known. `processing` runs a sheen over the filled part, so a transfer stalled at 48% does not look like a live one. `type` colours the bar with the outcome once the job ends; a bar is never coloured to mean “in progress”. `size` `xs` (2 px) on the edge of a row, a card or a toast (`flush` squares its ends), `lg` (8 px) for a page’s main operation.',
      items: [],
      live: { component: ProgressJobs, source: progressJobsSource },
    },
  ],
};
