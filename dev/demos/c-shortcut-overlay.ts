import { CShortcutOverlay } from '../../src';
import ShortcutOwnKey from './live/ShortcutOwnKey.vue';
import shortcutOwnKeySource from './live/ShortcutOwnKey.vue?raw';
import ShortcutScene from './live/ShortcutScene.vue';
import type { ComponentDemo } from '../types';

export const cShortcutOverlayDemo: ComponentDemo = {
  name: 'CShortcutOverlay',
  summary:
    'Every shortcut of the current page, in groups, in a dialog that `?` opens from anywhere but a text field (`:hotkey="false"` when the app binds the key itself). It only lists keys, it does not bind them: build `groups` from the same table that binds them, so the list stays true. Keys show as ⌘ on a Mac and Ctrl elsewhere.',
  component: CShortcutOverlay,
  scene: ShortcutScene,
  playgroundProps: {
    description: 'Cluster detail',
    note: 'Sequences time out after 1.2 s',
    show: false,
  },
  examples: [
    {
      title: 'One group, the app’s own key',
      description:
        'A single group is one column. `:hotkey="false"` leaves `?` to the app; open it with `v-model:show`. `title` names what the keys are for.',
      items: [],
      live: { component: ShortcutOwnKey, source: shortcutOwnKeySource },
    },
  ],
};
