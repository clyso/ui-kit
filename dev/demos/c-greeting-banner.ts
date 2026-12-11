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
    'The greeting at the top of a dashboard, in place of its page header: one per dashboard, never stacked. `title` greets and is the page’s one `h1`, `eyebrow` above it gives the date, `description` one useful status line; `color` picks the art.',
  component: CGreetingBanner,
  playgroundStyle: 'width: 100%',
  playgroundProps: { ...COPY, color: 'green' },
  examples: [
    {
      title: 'Three colourways',
      description:
        '`color`: `blue`, `green` or `grey`. Pick one per product and keep it, so the consoles tell themselves apart.',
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
        '`animated`: each wave drifts slowly at its own pace, as behind a `CCoverPage`. Keep it to one banner that opens a page, never in a list. Under reduced motion the waves stand still.',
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
        '`tall` for a hero dashboard; `#actions` holds one or two buttons, the next thing to do.',
      items: [],
      live: { component: GreetingActions, source: greetingActionsSource },
    },
    {
      title: 'A status line with markup, the page’s heading',
      description:
        'The default slot takes the status line with markup of its own, in place of `description`: a count in bold, a link to the cluster. The greeting is the page’s `h1` (`level` 1, the default): the dashboard has no `CPageHeader`, and its controls, a time range or Refresh, go in a row under the banner. `level` 2 or 3 only where the banner stands under another heading.',
      items: [],
      live: { component: GreetingStatus, source: greetingStatusSource },
    },
  ],
};
