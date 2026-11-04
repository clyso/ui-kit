import { CBadge } from '../../src';
import BadgeCounts from './live/BadgeCounts.vue';
import BadgeInline from './live/BadgeInline.vue';
import badgeInlineSource from './live/BadgeInline.vue?raw';
import badgeCountsSource from './live/BadgeCounts.vue?raw';
import BadgeScene from './live/BadgeScene.vue';
import BadgeTypes from './live/BadgeTypes.vue';
import badgeTypesSource from './live/BadgeTypes.vue?raw';
import type { ComponentDemo } from '../types';

export const cBadgeDemo: ComponentDemo = {
  name: 'CBadge',
  summary:
    'A count, or a dot for “something changed here”, pinned to the top-right corner of a button, an icon button or a menu item it wraps; wrapping nothing, it stands in the line. It is small and hidden from screen readers, so the anchor’s own label says the same (“Alerts, 3 new”). One per anchor; the anchor needs a visible border or fill, so not on a ghost button; not on tabs, where the count goes in the label.',
  component: CBadge,
  scene: BadgeScene,
  slotCode: '<CButton variant="secondary">Alerts</CButton>',
  playgroundProps: { value: 3 },
  examples: [
    {
      title: 'Counts and dots',
      description:
        'Past `max` (99) the count reads `99+`: a bigger number is noise. At 0 the badge is gone unless `showZero`. `dot` says something changed, with no number.',
      items: [],
      live: { component: BadgeCounts, source: badgeCountsSource },
    },
    {
      title: 'Types',
      description:
        'The tag’s names, filled solid: at this size a tint would not read. `error` is the default, since the usual reason to badge something is that it needs attention; `neutral` is for a count with no urgency.',
      items: [],
      live: { component: BadgeTypes, source: badgeTypesSource },
    },
    {
      title: 'In the line',
      description:
        'With nothing in its slot the badge stands where it is written, with no ring: a dot beside a host, a count beside a heading. The words beside it still say the state.',
      items: [],
      live: { component: BadgeInline, source: badgeInlineSource },
    },
  ],
};
