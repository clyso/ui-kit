import { CSegmented } from '../../src';
import NotifyField from './live/NotifyField.vue';
import notifyFieldSource from './live/NotifyField.vue?raw';
import type { ComponentDemo } from '../types';

const RANGES = [
  { value: '1h', label: '1 h' },
  { value: '24h', label: '24 h' },
  { value: '7d', label: '7 d' },
  { value: '30d', label: '30 d' },
];

const VIEWS = [
  { value: 'list', label: 'List' },
  { value: 'board', label: 'Board' },
  { value: 'calendar', label: 'Calendar', disabled: true },
];

export const cSegmentedDemo: ComponentDemo = {
  name: 'CSegmented',
  summary:
    'One choice of two to four short ones, all in view, that takes effect at once: a chart’s time range, a list or a board. It is a radio group drawn as one bar, so it is one Tab stop, the arrow keys move the choice, and a screen reader says “2 of 4”. Choices applied on Save, more than four, or labels of unknown length are radios. Switching what is shown below is tabs.',
  component: CSegmented,
  playgroundProps: { options: RANGES, modelValue: '24h', label: 'Time range' },
  // A width for `block` to fill: the stage itself shrinks to its content.
  playgroundStyle: 'width: min(360px, 100%)',
  examples: [
    {
      title: 'A time range',
      description:
        'The chosen segment comes forward in the accent’s edge, tint and ink. [[tab]] into the bar and press [[left]] or [[right]].',
      items: [
        {
          props: { options: RANGES, modelValue: '24h', label: 'Time range' },
        },
      ],
    },
    {
      title: 'Off',
      description:
        'One option `disabled`: shown, not chosen. The whole bar `disabled`: what is chosen still reads as chosen.',
      items: [
        {
          props: { options: VIEWS, modelValue: 'list', label: 'View' },
          label: 'Calendar disabled',
        },
        {
          props: {
            options: VIEWS,
            modelValue: 'board',
            disabled: true,
            label: 'View',
          },
          label: 'disabled',
        },
      ],
    },
    {
      title: 'Icons',
      description:
        'An `icon` before the label, or the icon alone with `iconOnly`: the label is then its tooltip and what a screen reader says.',
      items: [
        {
          props: {
            options: [
              { value: 'list', label: 'List', icon: 'menu' },
              { value: 'grid', label: 'Grid', icon: 'grid' },
            ],
            modelValue: 'list',
            label: 'Layout',
          },
          label: 'icon and label',
        },
        {
          props: {
            options: [
              { value: 'light', label: 'Light', icon: 'sun', iconOnly: true },
              { value: 'dark', label: 'Dark', icon: 'moon', iconOnly: true },
            ],
            modelValue: 'dark',
            label: 'Theme',
          },
          label: 'iconOnly',
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        'The input’s heights, so a bar lines up with the field beside it: `sm` 30, `md` follows the density, `lg` 44, `touch` 44 with wider segments.',
      items: [
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            size: 'sm',
            label: 'Time range',
          },
          label: 'sm · 30',
        },
        {
          props: { options: RANGES, modelValue: '24h', label: 'Time range' },
          label: 'md · 36',
        },
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            size: 'lg',
            label: 'Time range',
          },
          label: 'lg · 44',
        },
      ],
    },
    {
      title: 'In a field',
      description:
        '`block` spans the field, the choices sharing it equally. The field’s label names the bar.',
      items: [],
      live: { component: NotifyField, source: notifyFieldSource },
    },
  ],
};
