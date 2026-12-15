import { CGreetingBanner } from '../../src';
import GreetingStatus from './live/GreetingStatus.vue';
import greetingStatusSource from './live/GreetingStatus.vue?raw';
import GreetingActions from './live/GreetingActions.vue';
import greetingActionsSource from './live/GreetingActions.vue?raw';
import type { ComponentDemo } from '../types';

const COPY = {
  eyebrow: 'Thursday, 19 November',
  title: 'Good morning, Anna',
  description: 'All 14 clusters healthy. 2 migrations in flight.',
};

export const cGreetingBannerDemo: ComponentDemo = {
  name: 'CGreetingBanner',
  summary:
    'A greeting banner is a wide banner with a greeting and wave art that opens a dashboard ("Good morning, Anna"). Put it at the top of the dashboard instead of a `CPageHeader`. Use only one per dashboard, and never stack several. `title` is the greeting and the page’s only `h1`. `eyebrow` is a small line above it, such as the date, and `description` is one useful status line under it. `color` chooses the colour of the art.',
  component: CGreetingBanner,
  playgroundStyle: 'width: 100%',
  playgroundProps: { ...COPY, color: 'green' },
  examples: [
    {
      title: 'Three colours',
      description:
        '`color` can be `blue`, `green` or `grey`. Pick one colour per product and keep it, so that users can tell the products’ consoles apart.',
      alignTop: true,
      items: [
        {
          props: { ...COPY, color: 'blue' },
          block: true,
        },
        {
          props: { ...COPY, color: 'green' },
          block: true,
        },
        {
          props: { ...COPY, color: 'grey' },
          block: true,
        },
      ],
    },
    {
      title: 'Drifting waves',
      description:
        'With `animated`, each wave drifts slowly at its own pace, as on a `CCoverPage`. Use it only for one banner that opens a page, never for banners in a list. When the user has turned motion off (reduced motion), the waves stand still.',
      alignTop: true,
      items: [
        {
          props: { ...COPY, color: 'green', animated: true },
          block: true,
        },
        {
          props: { ...COPY, color: 'blue', animated: true, tall: true },
          block: true,
        },
      ],
    },
    {
      title: 'Tall, with an action',
      description:
        '`tall` makes the banner taller, for a dashboard where the banner is the main element. The `#actions` slot holds one or two buttons for the next thing to do.',
      items: [],
      live: { component: GreetingActions, source: greetingActionsSource },
    },
    {
      title: 'A status line with markup, and the heading level',
      description:
        'To format the status line, for example with a count in bold or a link to the cluster, put it in the default slot instead of `description`. The greeting is the page’s `h1` (`level` 1, the default), because the dashboard has no `CPageHeader`. Put the dashboard’s controls, such as a time range or Refresh, in a row under the banner. Use `level` 2 or 3 only when the banner stands under another heading.',
      items: [],
      live: { component: GreetingStatus, source: greetingStatusSource },
    },
  ],
};
