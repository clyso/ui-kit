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
    'One number that matters, in a card: a dashboard’s headline figure. Give it a `label`, a `value` (grouped and rounded to `precision`) and its `unit`; `delta` with `trend` and `sentiment` says how it moved, `note` against what. `color` colours a state worth looking at, `to` makes the card a link, `loading` waits for the number. One number a card: a second number is a second card.',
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
        'A row of cards: a grid of columns at least `--page-stat-min-w` wide that fill the row, so a wide screen fits more cards and a phone one a row, full width. `value` is grouped and rounded to `precision`, as the browser’s language writes numbers; `locale` sets another. `trend` sets the arrow, `sentiment` whether the move is good: lag falling is down and good, failures rising up and bad. Set `color` only when the number is a state worth looking at. With `to` the card is a link.',
      items: [],
      live: { component: StatRow, source: statRowSource },
    },
    {
      title: 'With a trend line',
      description:
        'The `#chart` slot puts a `CSparkline` under the number: how it got there, at a glance. The line takes the card’s `color`; a `color` on the sparkline itself overrides it (Error rate). `area` fills under the line; a `null` in `data` breaks it. A `sm` card shows no line.',
      items: [],
      live: { component: StatTrend, source: statTrendSource },
    },
    {
      title: 'Loading, no reading, an old reading, small',
      description:
        '`loading` on a first load: a skeleton in the number’s place (Objects). Once the card has been shown, `loading` keeps what it shows, the number or the dash and their note, dimmed under a spinner, so the card keeps its height: press Refresh. No `value`: a dash, and the reason in `note` — a metric with no reading is not a metric reading zero. `stale` keeps the last good number, dimmed, with its age. `size="sm"` for a dense grid; `lg` for the one number a page is about.',
      items: [],
      live: { component: StatStates, source: statStatesSource },
    },
  ],
};
