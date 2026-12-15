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
    'An anchor is a list of the sections of a long page, shown beside the page. It highlights the section the user is reading, and a click on an entry scrolls the page to that section. Use it on long pages such as settings or reports. Place it in a narrow column on the right that stays in view while the page scrolls, as on this page, and leave it out on phones (`useViewport().isMobile`). Each entry in `items` has the `id` of a section and a `title`; `children` adds one level of subsections. Set `offset` when a sticky header covers the top of the page, and `container` when the sections scroll inside their own box instead of the window.',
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
        'Here the report scrolls inside its own box, which is passed as `container`. The `children` of Health put Placement groups and Drives one level deeper. The highlighted entry is the last section whose heading has scrolled past the top. A click scrolls that section to the top and moves the keyboard focus to it, so give the headings `tabindex="-1"`. Bind `v-model` to read the `id` of the section in view. Hide the anchor on narrow screens.',
      items: [],
      live: { component: AnchorReport, source: anchorReportSource },
    },
    {
      title: 'Under a sticky header',
      description:
        'When a header or a toolbar sticks to the top over the content, set `offset` to its height plus a small gap. A clicked section then stops just below the header instead of behind it.',
      items: [],
      live: { component: AnchorSticky, source: anchorStickySource },
    },
    {
      title: 'Section in the URL',
      description:
        "With `hash` (on by default), a click also writes the section into the page URL, for example `#lifecycle`, so the link can be shared and opens at that section. Turn it off only when the app's router keeps its own state in the hash.",
      items: [],
      live: { component: AnchorAddress, source: anchorAddressSource },
    },
  ],
};
