import { CIcon, ICON_NAMES } from '../../src';
import IconSet from './live/IconSet.vue';
import iconSetSource from './live/IconSet.vue?raw';
import type { ComponentDemo } from '../types';

export const cIconDemo: ComponentDemo = {
  name: 'CIcon',
  summary:
    "Icon draws one of the kit's icons. Use it wherever a small picture helps the user recognize something: in buttons, lists, table rows, or next to a status. Choose the icon with `name` and its size with `size`. The icon takes the colour of the text around it. When an icon goes with a label, put the icon before the label, never after it.",
  component: CIcon,
  playgroundProps: { name: 'cluster' },
  propOptions: { name: ICON_NAMES },
  examples: [
    {
      title: 'Sizes',
      description:
        '`sm` (14 px) is for buttons and dense rows, `md` (16 px) for icons inside text, `lg` (20 px) for table rows and lists, and `xl` (24 px) for an icon on its own. `2xl`, `3xl` and `4xl` (32, 40 and 48 px) are for the large icon of a result message in a card, a section or a whole page.',
      items: (['sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const).map(
        (size) => ({
          props: { name: 'cluster', size },
          label: size,
        }),
      ),
    },
    {
      title: 'Icon inside text',
      description:
        'With `size="inherit"`, the icon is 1em, so it is as big as the text around it. Like every icon, it also takes the colour of that text.',
      items: [
        {
          props: { name: 'warning', size: 'inherit' },
          context: {
            text: '2 OSDs down',
            style: 'color: var(--warning-ink); font-size: var(--fs-sm)',
          },
        },
        {
          props: { name: 'check-circle', size: 'inherit' },
          context: {
            text: 'Healthy',
            style: 'color: var(--success-ink); font-size: var(--fs-lg)',
          },
        },
      ],
    },
    {
      title: 'Icon without text',
      description:
        'When no text next to the icon says what it means, give the icon an `aria-label`. Screen readers then read it as an image with that name. Next to text, an icon is decorative, and screen readers skip it.',
      items: [
        {
          props: { name: 'warning', size: 'lg', ariaLabel: 'Warning' },
          label: 'label="Warning"',
        },
      ],
    },
    {
      title: `The set · ${ICON_NAMES.length} icons`,
      description:
        'Every icon in the kit, with the `name` to pass for it. Type in the search field to find one. An application can add its own icons with `registerIcons` (see COMPONENTS.md).',
      items: [],
      live: { component: IconSet, source: iconSetSource },
    },
  ],
};
