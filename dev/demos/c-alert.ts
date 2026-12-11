import { CAlert } from '../../src';
import AlertActionColors from './live/AlertActionColors.vue';
import alertActionColorsSource from './live/AlertActionColors.vue?raw';
import AlertActions from './live/AlertActions.vue';
import alertActionsSource from './live/AlertActions.vue?raw';
import AlertBanner from './live/AlertBanner.vue';
import alertBannerSource from './live/AlertBanner.vue?raw';
import AlertInCard from './live/AlertInCard.vue';
import alertInCardSource from './live/AlertInCard.vue?raw';
import AlertCustom from './live/AlertCustom.vue';
import alertCustomSource from './live/AlertCustom.vue?raw';
import AlertDetails from './live/AlertDetails.vue';
import alertDetailsSource from './live/AlertDetails.vue?raw';
import AlertTypes from './live/AlertTypes.vue';
import alertTypesSource from './live/AlertTypes.vue?raw';
import type { ComponentDemo } from '../types';

export const cAlertDemo: ComponentDemo = {
  name: 'CAlert',
  summary:
    'A message in the flow of the page about the page or a section of it: it stays until the state changes or the user closes it. `banner` makes one about the whole system, across the top of the window. Use few: plain information is ordinary text, and a confirmation of what the user just did is a `CToast`.',
  component: CAlert,
  children: 'Production is 86% full and will fill up in about 9 days.',
  playgroundStyle: 'width: min(520px, 100%)',
  playgroundProps: { color: 'warning', title: 'Disk space is running low' },
  examples: [
    {
      title: 'Types',
      description:
        'Least urgent first; pick the lowest one that is true. `neutral` for something off on purpose, `primary` for news in the product’s colour, `info` for context, `success` for a result the user waited for, `warning` for something degraded or that can’t run here, `error` for something that failed. A warning and an error are announced to screen readers as they appear.',
      items: [],
      live: { component: AlertTypes, source: alertTypesSource },
    },
    {
      title: 'Actions, and closing',
      description:
        'Small `CButton`s in `#actions`, under the text: `size="sm"`, `soft` for the main one and `ghost` for the other. They take the alert’s colour by themselves, so the product’s accent never lands in a warning or an error. `closable` adds a close button: the alert folds away and emits `close`. `v-model:show` brings it back when there is news. Space alerts with a margin on the alert (its `class`), not a `gap` on the list: the margin folds away with it.',
      items: [],
      live: { component: AlertActions, source: alertActionsSource },
    },
    {
      title: 'Actions in the alert’s colour',
      description:
        'A `soft` or `ghost` button in `#actions` takes the alert’s colour unless it sets a `color`: `color="neutral"` keeps one grey (Copy report, beside the actions that fix the failure). In a `neutral` or `primary` alert they stay neutral, and the close button always does. A Retry or Repair in an error alert is red because the failure is, not because it destroys anything.',
      items: [],
      live: { component: AlertActionColors, source: alertActionColorsSource },
    },
    {
      title: 'Where something failed',
      description:
        'Put an error inside the card whose content failed, so the rest of the page keeps working. A `title` alone is enough; a Retry goes in `#actions`.',
      items: [],
      live: { component: AlertInCard, source: alertInCardSource },
    },
    {
      title: 'A message about the whole system',
      description:
        '`banner` makes a strip across the whole window, square and with no stripe, for news that concerns every page: maintenance, an outage, a licence about to end. It goes at the very top of the app: in `CLayout`’s `#header` slot, before the `CHeader`: the layout measures it with the header, so the menu below keeps its place. On a phone the header slot sticks, the banner with it: make it `closable`.',
      items: [],
      live: { component: AlertBanner, source: alertBannerSource },
    },
    {
      title: 'An icon and a title of its own',
      description:
        '`icon` puts another icon by name; `:icon="false"` drops it, for an alert that frames content of its own. The `#title` slot takes markup: a name as a link.',
      items: [],
      live: { component: AlertCustom, source: alertCustomSource },
    },
    {
      title: 'Details on demand',
      description:
        'For a cause too long to show at once: the details in a `CCollapseTransition`, and under them a `link` button with `disclosure`. Its chevron turns as it opens, and it stays last, under the details, to hide them again.',
      items: [],
      live: { component: AlertDetails, source: alertDetailsSource },
    },
  ],
};
