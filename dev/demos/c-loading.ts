import { CLoading } from '../../src';
import LoadingDelay from './live/LoadingDelay.vue';
import loadingDelaySource from './live/LoadingDelay.vue?raw';
import LoadingForm from './live/LoadingForm.vue';
import loadingFormSource from './live/LoadingForm.vue?raw';
import LoadingStats from './live/LoadingStats.vue';
import loadingStatsSource from './live/LoadingStats.vue?raw';
import LoadingTall from './live/LoadingTall.vue';
import loadingTallSource from './live/LoadingTall.vue?raw';
import type { ComponentDemo } from '../types';

export const cLoadingDemo: ComponentDemo = {
  name: 'CLoading',
  summary:
    'A busy overlay over a block that is already there: a card being refreshed, a chart recomputed, a form being saved. The content stays in place, dimmed and out of reach, with a spinner over its middle. It appears only after a short delay, so a fast answer shows nothing, and once shown it stays long enough not to flicker. For content that has not arrived yet, draw a `CSkeleton` instead.',
  component: CLoading,
  children: 'The block that gets busy: a card, a chart, a form.',
  playgroundProps: { loading: true, label: 'Refreshing' },
  examples: [
    {
      title: 'A card refreshing',
      description:
        'Wrap what gets busy and set `loading` while it does. The cards stay where they are, so nothing moves when the numbers come; `label` says what is happening, under the spinner and to a screen reader (politely). The wrapper is `aria-busy` at once.',
      items: [],
      live: { component: LoadingStats, source: loadingStatsSource },
    },
    {
      title: 'A form while saving',
      description:
        'Over a form, the fields cannot be changed while the save runs: the content is inert, so a click does nothing and the focus cannot go in. A focus that was inside (the Save button, pressed with Enter) waits on the wrapper and comes back when the save is done.',
      items: [],
      live: { component: LoadingForm, source: loadingFormSource },
    },
    {
      title: 'Fast answers show nothing',
      description:
        '`delay` (200 ms) is how long a wait goes before the overlay appears: the 120 ms answer never shows it. Once shown, it stays at least 300 ms, so the 260 ms answer does not flash for a frame. Without a `label`, nothing is written and a screen reader hears “Loading”.',
      items: [],
      live: { component: LoadingDelay, source: loadingDelaySource },
    },
    {
      title: 'A tall block',
      description:
        'The spinner keeps to the middle of what can be seen of the block, not of the whole block: scroll the page while it loads and it stays in view.',
      items: [],
      live: { component: LoadingTall, source: loadingTallSource },
    },
  ],
};
