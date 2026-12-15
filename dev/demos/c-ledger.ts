import { CLedger } from '../../src';
import LedgerScene from './live/LedgerScene.vue';
import LedgerStates from './live/LedgerStates.vue';
import ledgerStatesSource from './live/LedgerStates.vue?raw';
import { LEDGER } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cLedgerDemo: ComponentDemo = {
  name: 'CLedger',
  summary:
    'A ledger is an audit log of important actions: for each action, it shows who did it, what was done, when, and why. The newest entries are at the top. Use it to show the history of changes to a cluster or a resource. Actions done by bots are listed too and marked as automation. Pass the records in `data`; the `impact` of each record marks it as destructive, high-impact or routine. A filter above the list lets the user show only one kind of entry (`v-model:filter`); `show-filter` turns it on or off. With `selectable`, the user can click an entry to open its full details (`v-model:selected-key` and the `select` event). To show a single record on its own, use `CLedgerEntry`.',
  component: CLedger,
  scene: LedgerScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: {
    title: 'Trust ledger · last 24 h · 5 entries',
    selectable: true,
    level: 4,
  },
  playgroundNames: { data: 'entries' },
  playgroundScript: `import { CLedger, type LedgerRecord } from '@clyso/ui-kit';

// The records, from the app's audit API.
const entries: LedgerRecord[] = [];`,
  examples: [
    {
      title: 'Without the filter',
      description:
        'Set `:show-filter="false"` for a short list, for example on a resource’s page that shows only the entries for that resource.',
      items: [
        {
          props: {
            data: LEDGER.slice(0, 2),
            title: 'mcb-archive-2024-q3 · 2 entries',
            showFilter: false,
            level: 4,
          },
          block: true,
        },
      ],
    },
    {
      title: 'A preselected filter',
      description:
        '`v-model:filter` lets you set the filter from your code. Here it shows only the bots’ entries, as a link from a bot’s page might do.',
      items: [
        {
          props: { data: LEDGER, filter: 'bots', level: 4 },
          block: true,
        },
      ],
    },
    {
      title: 'Loading',
      description:
        'While the first records load, `loading` shows skeleton placeholders in place of the entries. Press Reload to refresh: the entries stay in place, dimmed under a spinner, and the ledger keeps its height.',
      items: [],
      live: { component: LedgerStates, source: ledgerStatesSource },
    },
    {
      title: 'Empty',
      description:
        'When there are no entries, or the filter hides them all, the ledger shows a small message that says so.',
      items: [
        {
          props: { data: [], title: 'Trust ledger · last 24 h', level: 4 },
          block: true,
        },
      ],
    },
  ],
};
