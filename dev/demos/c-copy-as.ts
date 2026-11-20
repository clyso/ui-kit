import { CCopyAs } from '../../src';
import CopyAsForm from './live/CopyAsForm.vue';
import copyAsFormSource from './live/CopyAsForm.vue?raw';
import { DRAIN_FORMATS } from './patterns-data';
import type { ComponentDemo } from '../types';

export const cCopyAsDemo: ComponentDemo = {
  name: 'CCopyAs',
  summary:
    'Beside every button that does a real operation: the same operation as chorusctl, curl, kubectl or Terraform, filled in with the form’s values, one click to the clipboard. The arrow picks another format, which the button then keeps. An operator can paste it into a runbook and run it instead: the UI is a fast path, the CLI is the record.',
  component: CCopyAs,
  playgroundProps: { formats: DRAIN_FORMATS },
  playgroundNames: { formats: 'formats' },
  examples: [
    {
      title: 'Beside the action',
      description:
        'Next to the form’s main button. `v-model:format` keeps the last choice, so a team that lives in Terraform gets it first next time.',
      items: [],
      live: { component: CopyAsForm, source: copyAsFormSource },
    },
  ],
};
