import { CLedgerEntry } from '../../src';
import LedgerTombstone from './live/LedgerTombstone.vue';
import ledgerTombstoneSource from './live/LedgerTombstone.vue?raw';
import { LEDGER } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cLedgerEntryDemo: ComponentDemo = {
  name: 'CLedgerEntry',
  summary:
    'One record of the trust ledger: when (in UTC, and how long ago), what and why (the action, its target, the reason quoted, the impact in facts), and who (a person or a bot, and how it reached the cluster). `CLedger` lists them; on its own it sits on the page of whatever it touched.',
  component: CLedgerEntry,
  playgroundStyle: 'width: 100%',
  playgroundProps: { record: LEDGER[1], level: 4 },
  playgroundNames: { record: 'record' },
  examples: [
    {
      title: 'Three classes',
      description:
        '`destructive` in red, `high` (a high-impact config change) in amber, `routine` plain. The class is in the words too, never in the colour alone.',
      items: [
        { props: { record: LEDGER[0], level: 4 }, block: true },
        { props: { record: LEDGER[1], level: 4 }, block: true },
        { props: { record: LEDGER[2], level: 4 }, block: true },
      ],
    },
    {
      title: 'The record sits with the resource',
      description:
        'A deleted bucket’s tombstone page shows who deleted it and why, for 90 days: whoever asks "what happened to X?" finds the answer on X.',
      items: [],
      live: {
        component: LedgerTombstone,
        source: ledgerTombstoneSource,
      },
    },
  ],
};
