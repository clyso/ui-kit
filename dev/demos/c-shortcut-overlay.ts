import { CShortcutOverlay } from '../../src';
import ShortcutOwnKey from './live/ShortcutOwnKey.vue';
import shortcutOwnKeySource from './live/ShortcutOwnKey.vue?raw';
import ShortcutScene from './live/ShortcutScene.vue';
import type { ComponentDemo } from '../types';

export const cShortcutOverlayDemo: ComponentDemo = {
  name: 'CShortcutOverlay',
  summary:
    'A shortcut overlay is a window that lists all keyboard shortcuts of the current page, in groups. Pressing `?` opens it from anywhere except a text field; set `:hotkey="false"` when the app binds that key itself. It only lists the keys and does not make them work: build `groups` from the same table that binds the keys, so the list always matches what the keys do. Keys show as ⌘ on a Mac and as Ctrl elsewhere.',
  component: CShortcutOverlay,
  scene: ShortcutScene,
  playgroundProps: {
    description: 'Cluster detail',
    note: 'Sequences time out after 1.2 s',
    show: false,
  },
  examples: [
    {
      title: 'One group, opened by the app',
      description:
        'A single group shows as one column. `:hotkey="false"` leaves the `?` key to the app, which opens the overlay with `v-model:show`. `title` names what the keys are for.',
      items: [],
      live: { component: ShortcutOwnKey, source: shortcutOwnKeySource },
    },
  ],
};
