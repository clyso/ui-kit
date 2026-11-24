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
    'One number that matters, in a card: a dashboard’s headline figure. Give it a `label`, a `value` (grouped and rounded to `precision`) and its `unit`; `delta` with `trend` and `sentiment` says how it moved, `footnote` against what. `type` colours a state worth looking at, `to` makes the card a link, `loading` waits for the number. One number a card: a second number is a second card.',
  component: CStatCard,
  playgroundProps: {
    label: 'Replication lag',
    value: 2.4,
    unit: 's',
    delta: '0.6 s',
    trend: 'down',
    sentiment: 'good',
    footnote: 'vs 1 h ago',
  },
  playgroundStyle: 'width: 280px',
  examples: [
    {
      title: 'A row of numbers',
      description:
        'Cards capped at 300 px, left aligned. A number is grouped and rounded to `precision`; it never truncates — it scales with the card and shrinks before it breaks. `trend` draws the arrow, `sentiment` colours it: lag falling is down and good, failures rising up and bad. `type` colours the rail and a faint wash, only when the number is a state worth looking at. With `to` the card is a link: it lifts on hover and its corner arrow fills.',
      items: [],
      live: { component: StatRow, source: statRowSource },
    },
    {
      title: 'With a trend line',
      description:
        'The `#chart` slot puts a `CSparkline` under the number: how it got there, at a glance. The line takes the card’s colour from its `type` (success, warning), or follows the page’s ink on a neutral card; a `type` on the sparkline itself overrides it (Error rate). `area` fills under the line. A gap in `data` (`null`) breaks the line where readings are missing. Not on a `sm` card: a 28 px line is decoration at that size. On `lg`, the one number a page is about, the line grows with the card.',
      items: [],
      live: { component: StatTrend, source: statTrendSource },
    },
    {
      title: 'Loading, no reading, an old reading, small',
      description:
        '`loading`: a skeleton in the number’s place. No `value`: a dash, and the reason in `footnote` — a metric with no reading is not a metric reading zero. `stale` keeps the last good number, dimmed, with its age. `size="sm"` for a dense grid; `lg` for the one number a page is about.',
      items: [],
      live: { component: StatStates, source: statStatesSource },
    },
  ],
};
