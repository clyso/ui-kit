import { CLogViewer } from '../../src';
import LogDates from './live/LogDates.vue';
import logDatesSource from './live/LogDates.vue?raw';
import LogEmpty from './live/LogEmpty.vue';
import logEmptySource from './live/LogEmpty.vue?raw';
import LogFeed from './live/LogFeed.vue';
import logFeedSource from './live/LogFeed.vue?raw';
import LogHistory from './live/LogHistory.vue';
import logHistorySource from './live/LogHistory.vue?raw';
import LogStates from './live/LogStates.vue';
import logStatesSource from './live/LogStates.vue?raw';
import LogTail from './live/LogTail.vue';
import logTailSource from './live/LogTail.vue?raw';
import { logLines } from './log-data';
import type { ComponentDemo } from '../types';

export const cLogViewerDemo: ComponentDemo = {
  name: 'CLogViewer',
  summary:
    'Structured logs as they are written: time, level, source and message in columns. Pass `lines` and name the log with `aria-label`. The user filters by level (`v-model:filter`) and searches (`v-model:search`); the view follows the newest line until they scroll away.',
  component: CLogViewer,
  playgroundProps: { lines: logLines(30), height: 260 },
  playgroundNames: { lines: 'lines' },
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'Tailing a stream',
      description:
        'New lines arrive at the bottom and the view stays on them ("tailing"). Scroll up to read and it stops; Latest, or scrolling back down, follows again. `v-model:follow` says which; `#actions` holds the log’s own buttons.',
      items: [],
      live: { component: LogTail, source: logTailSource },
    },
    {
      title: 'A long history, loaded as it is read',
      description:
        'Load a long log page by page as it is read: `load-older` fires when the oldest loaded line comes into view: prepend the page before it and the view keeps its place. Set `loading` while the page is fetched: the head shows a spinner in place of the count. `total` counts the whole log.',
      items: [],
      live: { component: LogHistory, source: logHistorySource },
    },
    {
      title: 'Newest on top, whole lines',
      description:
        '`newest="top"` for a feed read from the latest down; `wrap` shows long messages whole; keep it for short logs. Times given as text are shown as they are.',
      items: [],
      live: { component: LogFeed, source: logFeedSource },
    },
    {
      title: 'Loading and empty',
      description:
        '`loading` shows skeleton rows while the first lines load. With no lines the log says "No lines yet.", and "No lines match." when the filter or the search leaves none; `#empty` puts your own text there.',
      items: [],
      live: { component: LogStates, source: logStatesSource },
    },
    {
      title: 'Dates in UTC, no level filter',
      description:
        'A `Date` or epoch-milliseconds `time` reads as local `HH:mm:ss.SSS`; pass `format` to show it another way, here with the date in UTC. The time column is 13 characters wide; a longer text is cut. `:show-filter="false"` leaves out the level filter, for a log whose lines have no level.',
      items: [],
      live: { component: LogDates, source: logDatesSource },
    },
    {
      title: 'Your own empty state',
      description:
        'The `#empty` slot replaces "No lines yet." and "No lines match.": here a small `CResult` whose button clears the search through `v-model:search`.',
      items: [],
      live: { component: LogEmpty, source: logEmptySource },
    },
  ],
};
