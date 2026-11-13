import { CAnchor } from '../../src';
import AnchorScene from './live/AnchorScene.vue';
import AnchorReport from './live/AnchorReport.vue';
import anchorReportSource from './live/AnchorReport.vue?raw';
import type { ComponentDemo } from '../types';

export const cAnchorDemo: ComponentDemo = {
  name: 'CAnchor',
  summary:
    'Where you are on a long page: its sections in a list beside it, the one in view lit on a rail. A click scrolls there. As Ant’s `Anchor`, naive-ui’s `NAnchor` and Element’s `el-anchor`: `items` with an `id` and a `title`, `children` one level deeper, `offset` for a sticky header, `container` for a box that scrolls on its own.',
  component: CAnchor,
  scene: AnchorScene,
  playgroundProps: {
    items: [
      { id: 'pg-overview', title: 'Overview' },
      { id: 'pg-pools', title: 'Pools' },
      { id: 'pg-gateways', title: 'Gateways' },
      { id: 'pg-alerts', title: 'Alerts' },
    ],
  },
  playgroundNames: { items: 'sections' },
  examples: [
    {
      title: 'Beside a report',
      description:
        'The section whose heading has passed the top is lit; at the very bottom, the last one, however short. A click scrolls the section to the top — smoothly, unless the system asks for less motion — and moves the focus there for the keyboard (give the headings `tabindex="-1"`). With `hash` the address takes `#id` so the place can be shared; off here, as in any app whose router uses the hash. `v-model:active` reads the section in view. A clicked section stays lit while the page scrolls to it, even a short last one. On a narrow screen the app hides it.',
      items: [],
      live: { component: AnchorReport, source: anchorReportSource },
    },
  ],
};
