import { CLedger } from '../../src';
import LedgerScene from './live/LedgerScene.vue';
import type { ComponentDemo } from '../types';

export const cLedgerDemo: ComponentDemo = {
  name: 'CLedger',
  summary:
    'The trust ledger: who did what, when, and why, newest first. Not a log under Settings but a surface of its own: a destructive action is red, a high-impact config change amber, a routine one plain, and the four facets weigh the same, so any of the questions is answered in one sweep. Bots leave entries too, marked as automation and naming the human change behind them. Click an entry for its full record.',
  component: CLedger,
  scene: LedgerScene,
  playgroundStyle: 'width: 100%',
  playgroundProps: {
    title: 'Trust ledger · last 24 h · 5 entries',
    selectable: true,
    level: 4,
  },
  examples: [],
};
