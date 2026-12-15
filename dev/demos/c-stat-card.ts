import { CStatCard } from '../../src';
import StatRow from './live/StatRow.vue';
import statRowSource from './live/StatRow.vue?raw';
import StatStates from './live/StatStates.vue';
import StatTrend from './live/StatTrend.vue';
import statTrendSource from './live/StatTrend.vue?raw';
import statStatesSource from './live/StatStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cStatCardDemo: ComponentDemo = {
  name: 'CStatCard',
  summary:
    'A stat card shows one important number in a card, such as the replication lag or the number of objects. Use it for the main figures at the top of a dashboard or an overview page. Each card shows one number; for a second number, add a second card. Set `label` to say what the number is, `value` for the number itself, and `unit`, such as “s” or “TB”. To show how the number has changed, add `delta` with `trend` (the direction of the arrow) and `sentiment` (whether the change is good or bad), and use `note` to say what it is compared with. `color` marks a number that needs attention, `to` makes the card a link, and `loading` shows that the number is loading. Inside an editable `CDashboard`, the user moves the block by the grip in the card’s top right corner.',
  component: CStatCard,
  playgroundProps: {
    label: 'Replication lag',
    value: 2.4,
    unit: 's',
    delta: '0.6 s',
    trend: 'down',
    sentiment: 'good',
    note: 'vs 1 h ago',
  },
  playgroundStyle: 'width: 280px',
  examples: [
    {
      title: 'A row of numbers',
      description:
        'Put the cards in a grid whose columns are at least `--page-stat-min-w` wide and fill the row. A wide screen then fits more cards in a row, and a phone shows one full-width card per row. A number in `value` is rounded to `precision` digits, when it is set, and written with thousands separators in the app’s language, or in the browser’s language when the app sets none; `locale` sets another language. `trend` sets the direction of the arrow, and `sentiment` says whether the change is good. For example, falling lag is `down` and `good`, while rising failures are `up` and `bad`. Set `color` only when the number shows a state that needs attention. With `to`, the card is a link.',
      items: [],
      live: { component: StatRow, source: statRowSource },
    },
    {
      title: 'With a trend line',
      description:
        'Put a `CSparkline` in the `#chart` slot to show a small chart under the number, so the reader sees at a glance how the number got there. The line takes the card’s `color`; a `color` set on the sparkline itself wins (see Error rate). `area` fills the space under the line, and a `null` in `data` makes a gap in it. A card with `size="sm"` shows no chart.',
      items: [],
      live: { component: StatTrend, source: statTrendSource },
    },
    {
      title: 'Loading, no value, an old value, sizes',
      description:
        'With `loading` on the first load, a skeleton placeholder stands in place of the number (see Objects). After the card has been shown once, `loading` keeps the number or the dash and the note in place, dimmed under a spinner, so the card keeps its height; press Refresh to see it. Without a `value`, the card shows a dash; explain the reason in `note`, because a missing value is not the same as zero. `stale` keeps the last known number, dimmed, and shows how old it is. Use `size="sm"` for a dense grid and `lg` for the one main number of a page.',
      items: [],
      live: { component: StatStates, source: statStatesSource },
    },
  ],
};
