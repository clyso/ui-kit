import { CLedger } from '../../src';
import LedgerScene from './live/LedgerScene.vue';
import { LEDGER } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cLedgerDemo: ComponentDemo = {
  name: 'CLedger',
  summary:
    'The trust ledger: who did what, when, and why, newest first. Pass the records as `entries`; each one’s `impact` marks it destructive, high-impact or routine. Bots leave entries too, marked as automation. `filterable` adds the filter (`v-model:filter`); `selectable` lets the user pick an entry (`v-model:selected`, `@select`) to open its full record. For one record on its own, `CLedgerEntry`.',
  component: CLedger,
  scene: LedgerScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: {
    title: 'Trust ledger · last 24 h · 5 entries',
    selectable: true,
    level: 4,
  },
  playgroundNames: { entries: 'entries' },
  playgroundScript: `import { CLedger, type LedgerRecord } from '@clyso/ui-kit';

// The records, from the app's audit API.
const entries: LedgerRecord[] = [];`,
  examples: [
    {
      title: 'Without the filter',
      description:
        '`:filterable="false"` for a short list, on a resource’s page: only its own entries.',
      items: [
        {
          props: {
            entries: LEDGER.slice(0, 2),
            title: 'mcb-archive-2024-q3 · 2 entries',
            filterable: false,
            level: 4,
          },
          block: true,
        },
      ],
    },
    {
      title: 'A filter chosen',
      description:
        '`v-model:filter` sets the filter from outside: here the bots only, as a link from a bot’s page would open it.',
      items: [
        {
          props: { entries: LEDGER, filter: 'bots', level: 4 },
          block: true,
        },
      ],
    },
    {
      title: 'Empty',
      description:
        'No entries, or none the filter lets through: a small result says so.',
      items: [
        {
          props: { entries: [], title: 'Trust ledger · last 24 h', level: 4 },
          block: true,
        },
      ],
    },
  ],
};
