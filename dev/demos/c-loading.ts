import { CLoading } from '../../src';
import LoadingDelay from './live/LoadingDelay.vue';
import loadingDelaySource from './live/LoadingDelay.vue?raw';
import LoadingForm from './live/LoadingForm.vue';
import loadingFormSource from './live/LoadingForm.vue?raw';
import LoadingStats from './live/LoadingStats.vue';
import loadingStatsSource from './live/LoadingStats.vue?raw';
import LoadingTall from './live/LoadingTall.vue';
import loadingTallSource from './live/LoadingTall.vue?raw';
import LoadingSizes from './live/LoadingSizes.vue';
import loadingSizesSource from './live/LoadingSizes.vue?raw';
import type { ComponentDemo } from '../types';

export const cLoadingDemo: ComponentDemo = {
  name: 'CLoading',
  summary:
    'A busy overlay over a block that is already there: a card being refreshed, a chart recomputed, a form being saved. Wrap the block and set `loading`; the content stays in place but cannot be used. For content that has not arrived yet, use `CSkeleton` instead.',
  component: CLoading,
  children: 'The block that gets busy: a card, a chart, a form.',
  // Tall enough for the label: a short block shows the spinner alone.
  playgroundStyle: 'display: grid; width: min(480px, 100%); min-height: 160px',
  playgroundProps: { loading: true },
  examples: [
    {
      title: 'A card refreshing',
      description:
        'Wrap what gets busy and set `loading` while it does. `label` says what is happening, under the spinner and to a screen reader.',
      items: [],
      live: { component: LoadingStats, source: loadingStatsSource },
    },
    {
      title: 'A form while saving',
      description:
        'Over a form, the fields cannot be clicked or focused while the save runs. If the focus was inside (Save pressed with [[enter]]), it comes back when the save is done.',
      items: [],
      live: { component: LoadingForm, source: loadingFormSource },
    },
    {
      title: 'Fast answers show nothing',
      description:
        '`showDelay` (200 ms by default) is how long a wait goes before the overlay appears: the 120 ms answer never shows it. Once shown, it stays at least 300 ms, so the 260 ms answer does not flash. Without a `label`, nothing is written and a screen reader hears “Loading”.',
      items: [],
      live: { component: LoadingDelay, source: loadingDelaySource },
    },
    {
      title: 'Sizes',
      description:
        '`size`: `sm` for a small card or a row of fields, `md` by default, `lg` for a whole page or panel. The label shows only when you give one.',
      items: [],
      live: { component: LoadingSizes, source: loadingSizesSource },
    },
    {
      title: 'A tall block',
      description:
        'Over a block taller than the window, the spinner stays in view: start loading, then scroll the page.',
      items: [],
      live: { component: LoadingTall, source: loadingTallSource },
    },
  ],
};
