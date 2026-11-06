import { CAlert } from '../../src';
import AlertActions from './live/AlertActions.vue';
import alertActionsSource from './live/AlertActions.vue?raw';
import AlertInCard from './live/AlertInCard.vue';
import alertInCardSource from './live/AlertInCard.vue?raw';
import AlertTypes from './live/AlertTypes.vue';
import alertTypesSource from './live/AlertTypes.vue?raw';
import type { ComponentDemo } from '../types';

export const cAlertDemo: ComponentDemo = {
  name: 'CAlert',
  summary:
    'A message in the flow of the page about the page or a section of it: it stays until the state changes or the user closes it. A tint and a straight stripe on the left. Use few: plain information is grey text, and a confirmation of what the user just did is a toast.',
  component: CAlert,
  children: 'Production is 86% full and will fill up in about 9 days.',
  playgroundStyle: 'width: min(520px, 100%)',
  playgroundProps: { type: 'warning', title: 'Disk space is running low' },
  examples: [
    {
      title: 'Types',
      description:
        'Least urgent first; pick the lowest one that is true. `neutral` for something off on purpose, `info` for context, `success` for a result the user waited for, `warning` for something degraded or that can’t run here, `error` for something that failed. A warning and an error are announced to screen readers as they appear.',
      items: [],
      live: { component: AlertTypes, source: alertTypesSource },
    },
    {
      title: 'Actions, and closing',
      description:
        'Small buttons in `#actions`, under the text. `closable` adds a close button: the alert folds away and emits `close`. `v-model:show` brings it back when there is news.',
      items: [],
      live: { component: AlertActions, source: alertActionsSource },
    },
    {
      title: 'Where something failed',
      description:
        'An error goes inside the card whose content failed, so the rest of the page keeps working. A title alone is an alert.',
      items: [],
      live: { component: AlertInCard, source: alertInCardSource },
    },
  ],
};
