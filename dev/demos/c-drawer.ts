import { CDrawer } from '../../src';
import DrawerScene from './live/DrawerScene.vue';
import DrawerForm from './live/DrawerForm.vue';
import drawerFormSource from './live/DrawerForm.vue?raw';
import DrawerAction from './live/DrawerAction.vue';
import drawerActionSource from './live/DrawerAction.vue?raw';
import DrawerDetails from './live/DrawerDetails.vue';
import drawerDetailsSource from './live/DrawerDetails.vue?raw';
import type { ComponentDemo } from '../types';

export const cDrawerDemo: ComponentDemo = {
  name: 'CDrawer',
  summary:
    'A drawer is a panel that slides in from the right edge of the window, over the page. Use it to look at one item without leaving the list (a table row, a cluster), or to fill in a short form there (a new bucket); a longer form belongs on its own page. Open and close it with `v-model:show`. `title`, `eyebrow` and `description` fill its header, the content goes in the body, and the actions go in the `#footer` slot.',
  component: CDrawer,
  scene: DrawerScene,
  slotCode: `<CDescriptionList title="Overview">…</CDescriptionList>
<template #footer>
  <CButton variant="outline" @click="show = false">Done</CButton>
</template>`,
  playgroundProps: {
    title: 'Frankfurt',
    eyebrow: 'Cluster',
    description: '12 hosts · 2.4 PiB raw',
  },
  examples: [
    {
      title: 'Details of a table row',
      description:
        'Clicking a row opens the drawer. The `#title` slot puts a status tag next to the name, the `#description` slot adds one line of context, and `eyebrow` says what kind of thing it is. The body scrolls, while the header and the footer stay. [[esc]], the close button or a click outside closes the drawer. Drag the left edge to resize it, from 400 to 800 px and never wider than 60% of the window. Double-click the edge to go back to 480 px. From the keyboard, focus the edge and use [[left]] [[right]], or [[home]] and [[end]] for the narrowest and the widest width. `v-model:width` keeps the width between openings. The `#footer` slot holds the actions, the main one first; a read-only drawer has none.',
      items: [],
      live: { component: DrawerDetails, source: drawerDetailsSource },
    },
    {
      title: 'Tabs and one main action',
      description:
        'The `#tabs` slot sits under the header. The `#note` slot under the actions says what the main action will do before the user presses it. Set `persistent` while the action runs: [[esc]] and a click outside then do nothing until it ends.',
      items: [],
      live: { component: DrawerAction, source: drawerActionSource },
    },
    {
      title: 'A short form without a close button',
      description:
        'A few fields to create something, without leaving the list. The form is in the body and its buttons are in `#footer`, outside the form. Give `CForm` an `id`, and give the main `CButton` `type="submit"` and `form` set to that id. Then a click on the button, or [[enter]] in a field, validates the form and emits `submit`. `CCopyAs` in the footer is as wide as the buttons. `:closable="false"` removes the × for a drawer that ends with its own buttons, Create or Cancel. [[esc]] and a click outside still close it; set `persistent` while it saves to stop them too.',
      items: [],
      live: { component: DrawerForm, source: drawerFormSource },
    },
  ],
};
