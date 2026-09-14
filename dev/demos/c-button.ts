import { CButton } from '../../src';
import type { ComponentDemo } from '../types';

export const cButtonDemo: ComponentDemo = {
  name: 'CButton',
  summary:
    'One primary per visible region. Sentence-case verbs, never a noun phrase.',
  component: CButton,
  children: 'Add cluster',
  examples: [
    {
      title: 'Variants',
      description:
        'Primary follows the surface accent; danger also renders a marker glyph in high contrast, where every colour collapses to the same yellow.',
      items: [
        { props: { variant: 'primary' }, children: 'Add cluster' },
        { props: { variant: 'secondary' }, children: 'Cancel' },
        { props: { variant: 'ghost' }, children: 'Details' },
        { props: { variant: 'danger' }, children: 'Delete' },
      ],
    },
    {
      title: 'Sizes',
      description:
        '`md` follows the ambient density — change it in the top bar and only this row stays put. `sm` and `lg` are fixed heights.',
      items: [
        { props: { size: 'sm' }, children: 'Small' },
        { props: { size: 'md' }, children: 'Medium' },
        { props: { size: 'lg' }, children: 'Large' },
      ],
    },
    {
      title: 'States',
      items: [
        {
          props: { variant: 'primary' },
          children: 'Default',
          label: 'default',
        },
        {
          props: { variant: 'primary', loading: true },
          children: 'Saving',
          label: 'loading',
        },
        {
          props: { variant: 'primary', disabled: true },
          children: 'Unavailable',
          label: 'disabled',
        },
      ],
    },
    {
      title: 'With an icon',
      description:
        'The icon slot is decorative and hidden from assistive technology. An icon-only button has no visible text, so `label` is what names it.',
      items: [
        {
          props: { variant: 'secondary' },
          children: 'Export',
          slots: ['icon'],
        },
        {
          props: { variant: 'secondary', iconOnly: true, label: 'Export' },
          slots: ['icon'],
          label: 'iconOnly',
        },
        {
          props: { variant: 'ghost', iconOnly: true, label: 'Export' },
          slots: ['icon'],
          label: 'iconOnly · ghost',
        },
        {
          props: {
            variant: 'primary',
            iconOnly: true,
            block: true,
            label: 'Export',
          },
          slots: ['icon'],
          label: 'iconOnly · block',
        },
      ],
    },
    {
      title: 'Icon-only sizes',
      description:
        'The square is `--d-input-h` at `md`, so it follows density; `sm` and `lg` stay 30 and 44. In `compact` the ambient height is 30 too, which makes `sm` and `md` the same button.',
      items: [
        {
          props: {
            variant: 'secondary',
            iconOnly: true,
            size: 'sm',
            label: 'Export',
          },
          slots: ['icon'],
          label: 'sm',
        },
        {
          props: {
            variant: 'secondary',
            iconOnly: true,
            size: 'md',
            label: 'Export',
          },
          slots: ['icon'],
          label: 'md',
        },
        {
          props: {
            variant: 'secondary',
            iconOnly: true,
            size: 'lg',
            label: 'Export',
          },
          slots: ['icon'],
          label: 'lg',
        },
      ],
    },
    {
      title: 'Block',
      description: 'Owns its row — form footers, drawers, narrow layouts.',
      items: [{ props: { variant: 'primary', block: true }, children: 'Save' }],
    },
  ],
};
