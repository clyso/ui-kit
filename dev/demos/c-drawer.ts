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
    'A panel from the right, over the whole window, to look at one thing without leaving the list (a row of a table, a cluster) or to fill in a short form there (a new bucket); a longer form is a page. Open it with `v-model:show`; `title`, `eyebrow` and `description` fill its head, the content goes in the body and the actions in `#footer`.',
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
      title: 'A row’s details',
      description:
        'A clickable row opens it. `#title` puts a status tag beside the name, `#description` one line of context, and `eyebrow` says what kind of thing it is. The body scrolls; the head and the foot stay. [[esc]], the close button or a click outside closes it. Drag the left edge to resize it, from 400 to 800 px and never past 60% of the window; double-click it for 480 again, or focus it and use [[left]] [[right]]. `v-model:width` keeps the width between openings. `#footer` holds the actions, the main one first; a read-only drawer has none.',
      items: [],
      live: { component: DrawerDetails, source: drawerDetailsSource },
    },
    {
      title: 'Tabs and one main action',
      description:
        '`#tabs` sits under the head. A `#note` under the actions says what the main one will do before it is pressed. `persistent` while the action runs: [[esc]] and a click outside wait for it.',
      items: [],
      live: { component: DrawerAction, source: drawerActionSource },
    },
    {
      title: 'A short form, no close button',
      description:
        'A few fields to create something, without leaving the list. The form is in the body and its buttons in `#footer`, outside the form: give `CForm` an `id`, and the main `CButton` `type="submit"` and `form` with that id. A click on it and [[enter]] in a field check the form and send `submit`. `CCopyAs` in the footer is as wide as the buttons. `:closable="false"` drops the × for a drawer that ends with its own buttons: Create or Cancel. [[esc]] and a click outside still close it; `persistent` while it saves keeps those from closing it too.',
      items: [],
      live: { component: DrawerForm, source: drawerFormSource },
    },
  ],
};
