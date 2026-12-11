import { CAnchor } from '../../src';
import AnchorScene from './live/AnchorScene.vue';
import AnchorReport from './live/AnchorReport.vue';
import anchorReportSource from './live/AnchorReport.vue?raw';
import AnchorAddress from './live/AnchorAddress.vue';
import anchorAddressSource from './live/AnchorAddress.vue?raw';
import AnchorSticky from './live/AnchorSticky.vue';
import anchorStickySource from './live/AnchorSticky.vue?raw';
import type { ComponentDemo } from '../types';

export const cAnchorDemo: ComponentDemo = {
  name: 'CAnchor',
  summary:
    'Where you are on a long page: its sections in a list beside it, the one in view lit on a rail. A click scrolls there. On a page it stands in a narrow column at the right that sticks as the page scrolls, as on this one, and is left out on a phone (`useViewport().isMobile`). `items` with an `id` and a `title`, `children` one level deeper, `offset` for a sticky header, `container` for a box that scrolls on its own.',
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
        'Here the report scrolls in its own box, passed as `container`; `children` nest Placement groups and Drives under Health. The section whose heading has passed the top is lit. A click scrolls the section to the top and moves the focus there, so give the headings `tabindex="-1"`. `v-model` reads the section in view. Hide the anchor on a narrow screen.',
      items: [],
      live: { component: AnchorReport, source: anchorReportSource },
    },
    {
      title: 'Under a sticky header',
      description:
        'Set `offset` to the height of what sticks over the sections, a header or a toolbar, plus a little: a section then lands under it, not behind it.',
      items: [],
      live: { component: AnchorSticky, source: anchorStickySource },
    },
    {
      title: 'In the address',
      description:
        '`hash` (on by default) puts the section in the address on a click, `#lifecycle`, so the place can be shared and opened again. Turn it off only where the app’s router keeps its own state in the hash.',
      items: [],
      live: { component: AnchorAddress, source: anchorAddressSource },
    },
  ],
};
