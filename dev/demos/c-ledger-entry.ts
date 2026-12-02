import { CLedgerEntry } from '../../src';
import LedgerTombstone from './live/LedgerTombstone.vue';
import ledgerTombstoneSource from './live/LedgerTombstone.vue?raw';
import { LEDGER } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cLedgerEntryDemo: ComponentDemo = {
  name: 'CLedgerEntry',
  summary:
    'One record of the trust ledger, passed as `record`: when, what and why, and who (a person or a bot). `CLedger` lists many; use `CLedgerEntry` alone on the page of whatever the record touched.',
  component: CLedgerEntry,
  playgroundStyle: 'width: 100%',
  playgroundProps: { record: LEDGER[1], level: 4 },
  playgroundNames: { record: 'record' },
  examples: [
    {
      title: 'Three classes',
      description:
        'Set the record’s `impact`: `destructive` for a delete, `high` for a high-impact config change, `routine` for the rest.',
      items: [
        { props: { record: LEDGER[0], level: 4 }, block: true },
        { props: { record: LEDGER[1], level: 4 }, block: true },
        { props: { record: LEDGER[2], level: 4 }, block: true },
      ],
    },
    {
      title: 'Selectable',
      description:
        '`selectable` makes the entry open a detail pane: it takes a tab stop and fires `select`. `selected` marks the one whose pane is open.',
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
      title: 'The record sits with the resource',
      description:
        'Put the entry on the resource’s own page: here a deleted bucket’s tombstone page shows who deleted it and why.',
      items: [],
      live: {
        component: LedgerTombstone,
        source: ledgerTombstoneSource,
      },
    },
  ],
};
