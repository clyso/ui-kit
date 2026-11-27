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
    'The greeting at the top of a dashboard: one per dashboard, never stacked or under the page header. `title` greets, `eyebrow` above it gives the date, `description` one useful status line; `color` picks the art.',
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
      title: 'Tall, with an action',
      description:
        '`tall` for a hero dashboard; `#actions` holds one or two buttons, the next thing to do.',
      items: [],
      live: { component: GreetingActions, source: greetingActionsSource },
    },
    {
      title: 'A status line with markup, the page’s heading',
      description:
        'The default slot takes the status line with markup of its own, in place of `description`: a count in bold, a link to the cluster. `level` sets the greeting’s heading level: `1` when the banner is the dashboard’s only heading, `2` (the default) under a page header.',
      items: [],
      live: { component: GreetingStatus, source: greetingStatusSource },
    },
  ],
};
