import { CLedgerEntry } from '../../src';
import LedgerTombstone from './live/LedgerTombstone.vue';
import ledgerTombstoneSource from './live/LedgerTombstone.vue?raw';
import { LEDGER } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cLedgerEntryDemo: ComponentDemo = {
  name: 'CLedgerEntry',
  summary:
    'A ledger entry shows one record of the audit log: when an action happened, what was done and why, and who did it, a person or a bot. `CLedger` shows a list of such entries. Use `CLedgerEntry` on its own to show one record on the page of the thing it changed, for example who deleted a bucket and why. Pass the record in `record`.',
  component: CLedgerEntry,
  playgroundStyle: 'width: 100%',
  playgroundProps: { record: LEDGER[1], level: 4 },
  playgroundNames: { record: 'record' },
  examples: [
    {
      title: 'Three kinds of impact',
      description:
        'Set the `impact` of the record: `destructive` for a deletion, `high` for a high-impact config change, and `routine` for everything else.',
      items: [
        { props: { record: LEDGER[0], level: 4 }, block: true },
        { props: { record: LEDGER[1], level: 4 }, block: true },
        { props: { record: LEDGER[2], level: 4 }, block: true },
      ],
    },
    {
      title: 'Selectable',
      description:
        'With `selectable`, the user can click the entry to open its details. The entry can be reached with [[tab]] and emits `select`. `selected` marks the entry whose details are open.',
      items: [
        {
          props: { record: LEDGER[2], level: 4, selectable: true },
          label: 'selectable',
          block: true,
        },
        {
          props: {
            record: LEDGER[2],
            level: 4,
            selectable: true,
            selected: true,
          },
          label: 'selected',
          block: true,
        },
      ],
    },
    {
      title: 'On the resource’s page',
      description:
        'Put the entry on the page of the resource it is about. Here, the page of a deleted bucket shows who deleted it and why.',
      items: [],
      live: {
        component: LedgerTombstone,
        source: ledgerTombstoneSource,
      },
    },
  ],
};
