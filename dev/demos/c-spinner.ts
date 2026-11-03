import { CSpinner } from '../../src';
import type { ComponentDemo } from '../types';

export const cSpinnerDemo: ComponentDemo = {
  name: 'CSpinner',
  summary:
    'The one mark for a short wait with no known total. It takes the colour of whatever it sits in and never has its own. Work with a known total gets a progress bar instead.',
  component: CSpinner,
  examples: [
    {
      title: 'Sizes',
      description:
        '`sm` goes inside a button, `md` beside a label or in a table cell, `lg` alone in a panel, a page or an empty state.',
      items: [
        { props: { size: 'sm' }, label: 'sm · 14' },
        { props: { size: 'md' }, label: 'md · 20' },
        { props: { size: 'lg' }, label: 'lg · 40' },
      ],
    },
    {
      title: 'In place of an icon',
      description:
        '`inherit` is 1em, so the spinner is exactly as big as the icon or text it stands in for and nothing around it moves.',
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
      title: 'Beside a label',
      description:
        'The text says what is happening, so the spinner stays decorative. It inherits the ink of the line: here the muted metadata colour, then the accent.',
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
      title: 'Alone',
      description:
        'With no text beside it, give it a `label`. It becomes a status, and a screen reader announces what is loading.',
      items: [
        {
          props: { size: 'lg', label: 'Loading clusters' },
          label: 'label="Loading clusters"',
        },
      ],
    },
  ],
};
