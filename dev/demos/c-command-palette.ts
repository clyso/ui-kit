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
    'A command palette is a search window that opens over the page and lets the user find and open anything of one kind from anywhere: a page, a cluster, a command. [[mod+k]] opens it (see `hotkey`). Pass what can be found as `options`: pages to go to, things to switch to, commands to run, or all of them at once. The `select` event gives the chosen option. Choosing a row closes the palette; [[esc]] and a click outside close it too, and the focus then goes back to where it was.',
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
        'Pages with their `icon`. While nothing is typed, `recent` shows the pages opened lately, newest first. Each has a button that removes it, and [[delete]] removes the highlighted one (the `remove-recent` event); the app keeps the list. `recent-empty-text` shows a message when there is nothing recent yet. `v-model` is the page the user is on, and its row is ticked.',
      items: [],
      live: { component: PaletteNavigate, source: paletteNavigateSource },
    },
    {
      title: 'Switch cluster',
      description:
        '`size="sm"` gives smaller rows for a long list. `v-model` ticks the cluster the user is on, and the highlight starts there. To search a list on a server, bind `v-model:search`, fetch the results, and pass `:filter-method="() => true"`.',
      items: [],
      live: { component: PaletteClusters, source: paletteClustersSource },
    },
    {
      title: 'Commands',
      description:
        'An option’s `shortcut` shows the keys that run the command without the palette, written as `CKbd` takes them: `mod+r`, `g o`. The keys are only shown; the app binds them itself.',
      items: [],
      live: { component: PaletteCommands, source: paletteCommandsSource },
    },
    {
      title: 'Everything at once',
      description:
        'Options with `type: "group"` put pages, clusters and buckets under their own headings, and the `recent` items show while nothing is typed. The rows use `size="sm"`, because the groups are long.',
      items: [],
      live: { component: PaletteEverything, source: paletteEverythingSource },
    },
  ],
};
