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
    'A loading overlay covers a block that is already on the page while it is busy: a card being refreshed, a chart being recomputed, a form being saved. Wrap the block in `CLoading` and set `loading`; the content stays in place, with a spinner over it, but cannot be used. `fullscreen` covers the whole window while the whole app waits, and the `#indicator` slot shows a progress bar with a percentage instead of the spinner. For content that has not arrived yet, use `CSkeleton` instead.',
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
        'Wrap the part that gets busy and set `loading` while it is busy. `label` says what is happening, under the spinner and to screen readers.',
      items: [],
      live: { component: LoadingStats, source: loadingStatsSource },
    },
    {
      title: 'A form while saving',
      description:
        'Over a form, the fields cannot be clicked or focused while the save runs. If the focus was inside the form (for example, Save was pressed with [[enter]]), it comes back when the save is done.',
      items: [],
      live: { component: LoadingForm, source: loadingFormSource },
    },
    {
      title: 'Fast answers show no overlay',
      description:
        '`showDelay` (200 ms by default) is how long the wait must last before the overlay appears, so the 120 ms answer never shows it. Once shown, the overlay stays for at least 300 ms, so the 260 ms answer does not flash. Without a `label`, no text is shown and a screen reader hears “Loading”.',
      items: [],
      live: { component: LoadingDelay, source: loadingDelaySource },
    },
    {
      title: 'Sizes',
      description:
        'Use `size="sm"` for a small card or a row of fields, `md` (the default) for most blocks, and `lg` for a whole page or panel. The label shows only when you set one.',
      items: [],
      live: { component: LoadingSizes, source: loadingSizesSource },
    },
    {
      title: 'Your own indicator',
      description:
        'When the wait can be measured, put a `CProgress` with its percentage in the `#indicator` slot in place of the spinner, and give it a width. `label` still shows under it. A screen reader reads the bar normally, while the spinner is hidden from it.',
      items: [],
      live: { component: LoadingIndicator, source: loadingIndicatorSource },
    },
    {
      title: 'Content under the spinner',
      description:
        'The default slot’s `spinning` prop is `true` while this block’s own spinner is drawn over it: after `showDelay`, and for the minimum time. Here a number in the middle of the block, where the spinner appears, moves aside meanwhile and comes back when the spinner goes.',
      items: [],
      live: { component: LoadingSpinning, source: loadingSpinningSource },
    },
    {
      title: 'The whole screen',
      description:
        'Use `fullscreen` for a wait that the whole app must sit out, such as switching the cluster or a restore that replaces what every page shows. The spinner covers the whole window, over everything, modals included. The page under it dims, stops scrolling and takes no clicks or focus, and [[esc]] does not close it. When the wait ends, the focus goes back where it was. `showDelay` and the minimum time work as over a block, and `#indicator` works here too.',
      items: [],
      live: { component: LoadingFullscreen, source: loadingFullscreenSource },
    },
    {
      title: 'A tall block',
      description:
        'Over a block taller than the window, the spinner stays in view. Start loading, then scroll the page.',
      items: [],
      live: { component: LoadingTall, source: loadingTallSource },
    },
  ],
};
