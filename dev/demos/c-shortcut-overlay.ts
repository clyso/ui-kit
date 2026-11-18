import { CShortcutOverlay } from '../../src';
import ShortcutScene from './live/ShortcutScene.vue';
import type { ComponentDemo } from '../types';

export const cShortcutOverlayDemo: ComponentDemo = {
  name: 'CShortcutOverlay',
  summary:
    'Every shortcut of the current page, in columns of groups, in a dialog that `?` opens from anywhere but a text field (GitHub, Gmail and Linear do the same). It lists, it does not bind: build `groups` from the same table that binds the keys, the routes for `g` then a letter and the page’s actions, so the list cannot drift. Keys are drawn by `CKbd`, ⌘ on a Mac and Ctrl elsewhere.',
  component: CShortcutOverlay,
  scene: ShortcutScene,
  playgroundProps: {
    description: 'Cluster detail',
    note: 'Sequences time out after 1.2 s',
  },
  examples: [],
};
