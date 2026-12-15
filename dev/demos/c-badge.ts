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
    'A badge is a small number or dot in the top-right corner of a button or a menu item. It tells the user that there is something new there, such as three unread alerts. Wrap the button in `CBadge` and set `value` to the count, or set `dot` when there is no number to show. Use one badge per element, and only on an element with a visible border or fill, so not on a ghost button. On tabs, put the count in the tab’s label instead. Screen readers do not announce the badge, so the element’s own label must say the same thing, for example “Alerts, 3 new”. With nothing inside, the badge stands in the line of text, for example next to a heading.',
  component: CBadge,
  scene: BadgeScene,
  slotCode: '<CButton variant="outline">Alerts</CButton>',
  playgroundProps: { value: 3 },
  examples: [
    {
      title: 'Counts and dots',
      description:
        'A count above `max` (99 by default) shows as `99+`. A count of 0 hides the badge unless you set `showZero`. With `dot`, the badge shows a dot without a number: something has changed.',
      items: [],
      live: { component: BadgeCounts, source: badgeCountsSource },
    },
    {
      title: 'Colours',
      description:
        '`color` takes the same names as `CTag`. The default, `error`, is for something that needs attention. Use `neutral` for a count that is not urgent, such as the number of selected items.',
      items: [],
      live: { component: BadgeTypes, source: badgeTypesSource },
    },
    {
      title: 'In a line of text',
      description:
        'When the default slot is empty, the badge stays where it is written, for example a dot next to a host name or a count next to a heading. Also write the state in words next to it.',
      items: [],
      live: { component: BadgeInline, source: badgeInlineSource },
    },
  ],
};
