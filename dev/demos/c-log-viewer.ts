import { CLogViewer } from '../../src';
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
    'Structured logs as they are written: time, level, source and message in fixed columns, so a stream reads down. The level is the only colour in a row; a stream of identical events does not shout. A level filter and a search over it; it follows the newest line until the operator scrolls away (naive’s `NLog`; Ant and Element have none).',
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
        'Only the rows in view are drawn, so a hundred thousand lines scroll as ten. `load-older` fires when the oldest loaded line comes into view: prepend the page before it and the view keeps its place. `total` counts the whole log.',
      items: [],
      live: { component: LogHistory, source: logHistorySource },
    },
    {
      title: 'Newest on top, whole lines',
      description:
        '`newest="top"` for a feed read from the latest down; `wrap` shows long messages whole (every line is then drawn, so keep it for short logs). Times given as text are shown as they are.',
      items: [],
      live: { component: LogFeed, source: logFeedSource },
    },
    {
      title: 'Loading and empty',
      description:
        'Skeleton rows while the first lines load; "No lines yet." before any, "No lines match." when the filter or the search leaves none (`#empty` for your own).',
      items: [],
      live: { component: LogStates, source: logStatesSource },
    },
  ],
};
