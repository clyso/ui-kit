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
    'A log viewer shows the lines of a log as they are written, with the time, level, source and message of each line in columns. Use it for structured logs from a service or a job, where the user filters by level and searches. For raw command output with ANSI colours, use `CTerminal`. Pass the lines in `lines` and give the log a name with `aria-label`. The level filter is bound with `v-model:filter` and the search with `v-model:search`. The view follows the newest line as lines arrive, until the user scrolls away.',
  component: CLogViewer,
  playgroundProps: { lines: logLines(30), height: 260 },
  playgroundNames: { lines: 'lines' },
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'Following new lines',
      description:
        'New lines arrive at the bottom, and the view stays on the newest one ("tailing"). When the user scrolls up to read, the view stops following. Pressing Latest, or scrolling back down, makes it follow again. Bind `v-model:follow` to know or set whether it follows. Put the log’s own buttons into the `#actions` slot.',
      items: [],
      live: { component: LogTail, source: logTailSource },
    },
    {
      title: 'Loading older lines on scroll',
      description:
        'A long log can be loaded page by page while the user scrolls back. The `load-older` event fires when the oldest loaded line comes into view. Add the older page to the start of `lines`, and the view keeps its place. Set `loading` while the page is fetched; the head then shows a spinner instead of the count. Set `total` to the number of lines in the whole log.',
      items: [],
      live: { component: LogHistory, source: logHistorySource },
    },
    {
      title: 'Newest line on top, long lines wrapped',
      description:
        'Set `newest="top"` for a feed that is read from the latest line down. `wrap` shows long messages in full on several rows; use it only for short logs. This feed has no search field (`:filterable="false"`). Times given as strings are shown exactly as they are.',
      items: [],
      live: { component: LogFeed, source: logFeedSource },
    },
    {
      title: 'Loading and empty',
      description:
        'While the first lines load, `loading` shows skeleton rows (grey placeholder bars). With no lines, the log shows "No lines yet.". When no line matches the filter or the search, it shows "No lines match.". To show your own empty state, use the `#empty` slot.',
      items: [],
      live: { component: LogStates, source: logStatesSource },
    },
    {
      title: 'Dates in UTC, no level filter',
      description:
        'A `time` given as a `Date` or as epoch milliseconds is shown in local time as `HH:mm:ss.SSS`. Pass a `format` function to show it another way; here it shows the date and the time in UTC. The time column is 13 characters wide, and a longer text is cut off. `:show-filter="false"` hides the level filter, for a log whose lines have no level.',
      items: [],
      live: { component: LogDates, source: logDatesSource },
    },
    {
      title: 'Your own empty state',
      description:
        'The `#empty` slot replaces the built-in "No lines yet." and "No lines match.". Here it holds a small `CResult` with a button that clears the search through `v-model:search`.',
      items: [],
      live: { component: LogEmpty, source: logEmptySource },
    },
  ],
};
