import { CGreetingBanner } from '../../src';
import GreetingActions from './live/GreetingActions.vue';
import greetingActionsSource from './live/GreetingActions.vue?raw';
import type { ComponentDemo } from '../types';

const COPY = {
  eyebrow: 'Thursday, 19 November',
  title: 'Good morning, Anna',
  subtitle: 'All 14 clusters healthy. 2 migrations in flight.',
};

export const cGreetingBannerDemo: ComponentDemo = {
  name: 'CGreetingBanner',
  summary:
    'The greeting at the top of a dashboard: one per dashboard, never stacked or under the page header. The design system’s wave art in three colourways, picked by theme and never recoloured; the copy is live text, with one useful status line. High contrast drops the art for a black ground in a white frame.',
  component: CGreetingBanner,
  playgroundStyle: 'width: 100%',
  playgroundProps: { ...COPY, color: 'green' },
  examples: [
    {
      title: 'Three colourways',
      description:
        '`blue`, `green` and `grey`: pick one per product and keep it, so the consoles tell themselves apart.',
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
  ],
};
