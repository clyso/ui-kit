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
    'A segmented control is a bar of two to four short options joined together. The user picks exactly one, and the choice takes effect at once, such as the time range of a chart or a list view versus a board view. Pass the options in `options`; `v-model` holds the `value` of the chosen one. For a choice applied by a Save button, for more than four options, or for labels whose length you do not know, use `CRadioGroup`. To switch between panels of content below, use `CTabs`.',
  component: CSegmented,
  playgroundProps: {
    options: RANGES,
    modelValue: '24h',
    ariaLabel: 'Time range',
  },
  // A width for `block` to fill: the stage itself shrinks to its content.
  playgroundStyle: 'width: min(360px, 100%)',
  examples: [
    {
      title: 'A time range',
      description:
        'Click a segment to choose it. With the keyboard, press [[tab]] to move into the bar, then [[left]] or [[right]] to move the choice.',
      items: [
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            ariaLabel: 'Time range',
          },
        },
      ],
    },
    {
      title: 'Disabled',
      description:
        'Set `disabled` on one option to show it but stop the user from choosing it. Set `disabled` on the whole bar to turn off every option; the chosen one still looks chosen.',
      items: [
        {
          props: { options: VIEWS, modelValue: 'list', ariaLabel: 'View' },
          label: 'Calendar disabled',
        },
        {
          props: {
            options: VIEWS,
            modelValue: 'board',
            disabled: true,
            ariaLabel: 'View',
          },
          label: 'disabled',
        },
      ],
    },
    {
      title: 'Icons',
      description:
        'An option can show an `icon` before its label. With `iconOnly`, it shows the icon alone; the label then becomes the tooltip and the name that a screen reader says.',
      items: [
        {
          props: {
            options: [
              { value: 'list', label: 'List', icon: 'menu' },
              { value: 'grid', label: 'Grid', icon: 'grid' },
            ],
            modelValue: 'list',
            ariaLabel: 'Layout',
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
            ariaLabel: 'Theme',
          },
          label: 'iconOnly',
        },
      ],
    },
    {
      title: 'Sizes',
      description:
        'Give the bar the same `size` as the input beside it: `sm`, `md` (which follows the density), `lg`, or `touch`, which has wider segments for fingers.',
      items: [
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            size: 'sm',
            ariaLabel: 'Time range',
          },
          label: 'sm · 30',
        },
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            ariaLabel: 'Time range',
          },
          label: 'md · 36',
        },
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            size: 'lg',
            ariaLabel: 'Time range',
          },
          label: 'lg · 44',
        },
        {
          props: {
            options: RANGES,
            modelValue: '24h',
            size: 'touch',
            ariaLabel: 'Time range',
          },
          label: 'touch · 44',
        },
      ],
    },
    {
      title: 'In a form field',
      description:
        'Inside a `CField`, the bar keeps the width of its options. With `block`, it fills the field’s width and the options share it equally. The field’s label names the bar.',
      items: [],
      live: { component: NotifyField, source: notifyFieldSource },
    },
  ],
};
