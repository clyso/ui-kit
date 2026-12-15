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
    'An alert is a message box inside the page that tells the user about the state of the page or of one part of it. It stays visible until the state changes or the user closes it. Use it for something the user should notice: a problem, a risk or important news. For ordinary information write plain text instead, and to confirm what the user has just done use a `CToast`. Set the type with `color`, the main line with `title`, and put the details in the default slot. With `banner`, the alert becomes a strip across the top of the window, for news about the whole system.',
  component: CAlert,
  children: 'Production is 86% full and will fill up in about 9 days.',
  playgroundStyle: 'width: min(520px, 100%)',
  playgroundProps: { color: 'warning', title: 'Disk space is running low' },
  examples: [
    {
      title: 'Types',
      description:
        'The `color` prop sets the type. From the least to the most urgent: `neutral` for something that is off on purpose, `primary` for news in the product’s colour, `info` for context, `success` for a result the user was waiting for, `warning` for something that works worse than usual or cannot run here, and `error` for something that failed. Choose the least urgent type that is true. Screen readers announce a `warning` or an `error` alert as soon as it appears.',
      items: [],
      live: { component: AlertTypes, source: alertTypesSource },
    },
    {
      title: 'Actions and a close button',
      description:
        'Put small `CButton`s in the `#actions` slot; they appear under the text. Use `size="sm"`, with `soft` for the main action and `ghost` for the others. The buttons take the alert’s colour on their own, so the product’s accent colour never appears in a warning or an error. `closable` adds a close button: when it is pressed, the alert folds away and emits `close`. To show the alert again when there is news, bind `v-model:show`. To space several alerts apart, put a margin on each alert (through its `class`), not a `gap` on the list, because the margin folds away together with the alert.',
      items: [],
      live: { component: AlertActions, source: alertActionsSource },
    },
    {
      title: 'Actions in the alert’s colour',
      description:
        'A `soft` or `ghost` button in `#actions` takes the alert’s colour unless you set its `color`. Use `color="neutral"` to keep one button grey, such as Copy report next to the buttons that fix the failure. In a `neutral` or `primary` alert all buttons stay neutral, and the close button is always neutral. In an error alert, Retry or Repair is red because the failure is red, not because the action is dangerous.',
      items: [],
      live: { component: AlertActionColors, source: alertActionColorsSource },
    },
    {
      title: 'An error inside a card',
      description:
        'Put an error alert inside the card whose content failed to load, so the rest of the page keeps working. A `title` alone is often enough. Put a Retry button in `#actions`.',
      items: [],
      live: { component: AlertInCard, source: alertInCardSource },
    },
    {
      title: 'A message about the whole system',
      description:
        '`banner` turns the alert into a strip across the whole window, with square corners and no coloured stripe. Use it for news that concerns every page: maintenance, an outage, or a licence that is about to expire. Put it at the very top of the app, in the `#header` slot of `CLayout`, before the `CHeader`. The layout measures the banner together with the header, so the side menu below them stays in place. On a phone the header slot sticks to the top of the screen and the banner sticks with it, so make the banner `closable`.',
      items: [],
      live: { component: AlertBanner, source: alertBannerSource },
    },
    {
      title: 'A custom icon and title',
      description:
        '`icon` sets a different icon by name. `:icon="false"` removes the icon, which suits an alert that frames content of its own. The `#title` slot takes markup instead of plain text, for example a name as a link.',
      items: [],
      live: { component: AlertCustom, source: alertCustomSource },
    },
    {
      title: 'Details behind a button',
      description:
        'When the cause is too long to show at once, put the details in a `CCollapseTransition` and add a `link` button with `disclosure` under them. The button’s chevron turns when the details open. The button stays below the details, so the user can hide them again.',
      items: [],
      live: { component: AlertDetails, source: alertDetailsSource },
    },
  ],
};
