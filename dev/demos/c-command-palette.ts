import { CCommandPalette } from '../../src';
import { CLUSTERS } from './select-data';
import PaletteClusters from './live/PaletteClusters.vue';
import paletteClustersSource from './live/PaletteClusters.vue?raw';
import PaletteCommands from './live/PaletteCommands.vue';
import paletteCommandsSource from './live/PaletteCommands.vue?raw';
import PaletteEverything from './live/PaletteEverything.vue';
import paletteEverythingSource from './live/PaletteEverything.vue?raw';
import PaletteScene from './live/PaletteScene.vue';
import PaletteNavigate from './live/PaletteNavigate.vue';
import paletteNavigateSource from './live/PaletteNavigate.vue?raw';
import type { ComponentDemo } from '../types';

export const cCommandPaletteDemo: ComponentDemo = {
  name: 'CCommandPalette',
  summary:
    'Search over everything of one kind, from anywhere: [[mod+k]]. A dialog held high on the screen, so the list grows down from where the eye already is: pages to go to, things to switch to, commands to run, or all of them at once. What was typed is marked in each name. Picking a row closes it; [[esc]] and a click outside close it too, and the focus goes back where it was.',
  component: CCommandPalette,
  scene: PaletteScene,
  playgroundProps: {
    options: CLUSTERS,
    modelValue: 'production',
    show: false,
    hotkey: false,
  },
  // The code says how the button opens it.
  playgroundModels: ['show'],
  examples: [
    {
      title: 'Go to a page',
      description:
        'Pages with their `icon`. While nothing is typed, `recent` shows the pages opened lately, newest first, each with a button to drop it, or [[delete]] on the lit one (`remove-recent`); the app keeps the list. `recent-empty-label` says so when there is none yet. `v-model` is the page the user is on: its row is ticked, its icon and name in the accent, as a select’s picked option.',
      items: [],
      live: { component: PaletteNavigate, source: paletteNavigateSource },
    },
    {
      title: 'Switch cluster',
      description:
        '`size="sm"` rows for a long list; `v-model` ticks where the user is and the cursor starts there. For a list on a server, bind `v-model:query`, fetch, and pass `:filter="() => true"`.',
      items: [],
      live: { component: PaletteClusters, source: paletteClustersSource },
    },
    {
      title: 'Commands',
      description:
        'An option’s `shortcut` shows the keys that run it without the palette, as `CKbd` takes them: `mod+r`, `g o`. Shown only: the app binds them.',
      items: [],
      live: { component: PaletteCommands, source: paletteCommandsSource },
    },
    {
      title: 'Everything at once',
      description:
        'The recent items while nothing is typed, then pages, clusters and buckets in their own groups. `sm` rows, as the groups run long.',
      items: [],
      live: { component: PaletteEverything, source: paletteEverythingSource },
    },
  ],
};
