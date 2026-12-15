import { CSpinner } from '../../src';
import type { ComponentDemo } from '../types';

export const cSpinnerDemo: ComponentDemo = {
  name: 'CSpinner',
  summary:
    'A spinner is a small rotating circle that shows the user that something is loading and the wait has no known length. It takes the text colour of the element it stands in. For work with a known total, use `CProgress`; to cover a block that is already on the page while it is busy, use `CLoading`. Set `size`, and give `aria-label` when no text next to the spinner says what is loading.',
  component: CSpinner,
  examples: [
    {
      title: 'Sizes',
      description:
        'Use `sm` inside a button, `md` next to a label or in a table cell, and `lg` on its own in a panel, a page or an empty state.',
      items: [
        { props: { size: 'sm' }, label: 'sm · 14' },
        { props: { size: 'md' }, label: 'md · 20' },
        { props: { size: 'lg' }, label: 'lg · 40' },
      ],
    },
    {
      title: 'In place of an icon',
      description:
        '`size="inherit"` makes the spinner exactly as big as the icon or text it replaces, so nothing around it moves.',
      items: [
        {
          props: { size: 'inherit' },
          context: { text: '13px', style: 'font-size: 13px' },
        },
        {
          props: { size: 'inherit' },
          context: { text: '16px', style: 'font-size: 16px' },
        },
        {
          props: { size: 'inherit' },
          context: { text: '24px', style: 'font-size: 24px' },
        },
      ],
    },
    {
      title: 'Next to a label',
      description:
        'When text next to the spinner says what is happening, leave out `aria-label`. The spinner takes the colour of the text on its line.',
      items: [
        {
          props: { size: 'sm' },
          context: {
            text: 'Rebalancing 14 PGs…',
            style: 'color: var(--fg-2); font-size: var(--fs-sm)',
          },
        },
        {
          props: { size: 'sm' },
          context: {
            text: 'Testing connection…',
            style: 'color: var(--primary); font-size: var(--fs-sm)',
          },
        },
      ],
    },
    {
      title: 'On its own',
      description:
        'With no text next to it, give the spinner an `aria-label`. It then becomes a status, and a screen reader announces what is loading.',
      items: [
        {
          props: { size: 'lg', ariaLabel: 'Loading clusters' },
          label: 'label="Loading clusters"',
        },
      ],
    },
  ],
};
