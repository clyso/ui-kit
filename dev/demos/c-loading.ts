import { CLoading } from '../../src';
import LoadingDelay from './live/LoadingDelay.vue';
import loadingDelaySource from './live/LoadingDelay.vue?raw';
import LoadingForm from './live/LoadingForm.vue';
import loadingFormSource from './live/LoadingForm.vue?raw';
import LoadingFullscreen from './live/LoadingFullscreen.vue';
import loadingFullscreenSource from './live/LoadingFullscreen.vue?raw';
import LoadingIndicator from './live/LoadingIndicator.vue';
import loadingIndicatorSource from './live/LoadingIndicator.vue?raw';
import LoadingScene from './live/LoadingScene.vue';
import LoadingStats from './live/LoadingStats.vue';
import loadingStatsSource from './live/LoadingStats.vue?raw';
import LoadingTall from './live/LoadingTall.vue';
import loadingTallSource from './live/LoadingTall.vue?raw';
import LoadingSizes from './live/LoadingSizes.vue';
import loadingSizesSource from './live/LoadingSizes.vue?raw';
import LoadingSpinning from './live/LoadingSpinning.vue';
import loadingSpinningSource from './live/LoadingSpinning.vue?raw';
import type { ComponentDemo } from '../types';

export const cLoadingDemo: ComponentDemo = {
  name: 'CLoading',
  summary:
    'A busy overlay over a block that is already there: a card being refreshed, a chart recomputed, a form being saved. Wrap the block and set `loading`; the content stays in place but cannot be used. `fullscreen` covers the whole window while the whole app waits; `#indicator` puts a bar with its percentage in place of the spinner. For content that has not arrived yet, use `CSkeleton` instead.',
  component: CLoading,
  // Over the whole window the scene ends the wait after a moment, so the
  // playground's props can be reached again.
  scene: LoadingScene,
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
      title: 'An indicator of your own',
      description:
        'When the wait can be measured, `#indicator` takes a `CProgress` with its percentage in place of the spinner; give it a width. `label` still shows under it. A screen reader reads the bar as it is, where the spinner is hidden.',
      items: [],
      live: { component: LoadingIndicator, source: loadingIndicatorSource },
    },
    {
      title: 'What the spinner would cover',
      description:
        'The default slot’s `spinning` is true while this block’s own spinner is drawn over it: past `showDelay`, and through its minimum. A number in the block’s middle, where the spinner stands, steps aside meanwhile and is back as the spinner goes.',
      items: [],
      live: { component: LoadingSpinning, source: loadingSpinningSource },
    },
    {
      title: 'The whole screen',
      description:
        '`fullscreen` for a wait the whole app must sit out: switching the cluster, a restore that replaces what every page shows. The spinner covers the window over everything, modals included; the page under it dims, stops scrolling and takes no clicks or focus, and [[esc]] does not close it. When the wait ends, the focus goes back where it was. Same `showDelay` and minimum as over a block; `#indicator` works here too.',
      items: [],
      live: { component: LoadingFullscreen, source: loadingFullscreenSource },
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
