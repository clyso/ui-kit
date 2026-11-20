import { CLedgerMention } from '../../src';
import LedgerProse from './live/LedgerProse.vue';
import ledgerProseSource from './live/LedgerProse.vue?raw';
import type { ComponentDemo } from '../types';

export const cLedgerMentionDemo: ComponentDemo = {
  name: 'CLedgerMention',
  summary:
    'A ledger entry quoted in prose, in a runbook or a postmortem: a chip with the actor’s avatar, a link through to the full record. A bot keeps its own colour here too.',
  component: CLedgerMention,
  playgroundProps: { name: 'Camila Ortega', href: '#' },
  examples: [
    {
      title: 'In a postmortem',
      description:
        '`href` makes it a link to the entry; `bot` marks automation.',
      items: [],
      live: { component: LedgerProse, source: ledgerProseSource },
    },
  ],
};
