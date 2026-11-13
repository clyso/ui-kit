import { CCommandPalette } from '../../src';
import { CLUSTERS } from './select-data';
import PaletteClusters from './live/PaletteClusters.vue';
import paletteClustersSource from './live/PaletteClusters.vue?raw';
import type { ComponentDemo } from '../types';

export const cCommandPaletteDemo: ComponentDemo = {
  name: 'CCommandPalette',
  summary:
    'Search over everything of one kind, from anywhere: [[mod+k]]. A `CSearchList` in a dialog held high on the screen, so the list grows down from where the eye already is, with the count of matches and a line of keys at its foot. Picking a row closes it; [[esc]] and a click outside close it too, and the focus goes back where it was.',
  component: CCommandPalette,
  playgroundProps: { options: CLUSTERS, show: false, hotkey: false },
  examples: [
    {
      title: 'Switch cluster',
      description:
        '`v-model:show` opens it from a button too; `v-model` ticks where the user is, and the cursor starts there. What was typed is cleared each time it opens. Only one palette on a page should keep `hotkey` on.',
      items: [],
      live: { component: PaletteClusters, source: paletteClustersSource },
    },
  ],
};
