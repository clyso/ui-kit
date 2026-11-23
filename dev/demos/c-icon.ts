import { CIcon, ICON_NAMES } from '../../src';
import IconSet from './live/IconSet.vue';
import iconSetSource from './live/IconSet.vue?raw';
import type { ComponentDemo } from '../types';

export const cIconDemo: ComponentDemo = {
  name: 'CIcon',
  summary:
    'One line icon set on a 24-unit grid, 1.5 stroke, drawn in the colour of the text around it. Icons sit before a label, never after it.',
  component: CIcon,
  playgroundProps: { name: 'cluster' },
  propOptions: { name: ICON_NAMES },
  examples: [
    {
      title: 'Sizes',
      description:
        '`sm` 14 in buttons and dense rows, `md` 16 inline, `lg` 20 in table rows and lists, `xl` 24 standalone. `2xl`, `3xl` and `4xl` (32, 40, 48) are for the result icon of a card, a section and a whole page. Smaller sizes scale the same 24-unit artwork; nothing is redrawn.',
      items: (['sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const).map(
        (size) => ({
          props: { name: 'cluster', size },
          label: size,
        }),
      ),
    },
    {
      title: 'In text',
      description:
        '`inherit` is 1em, so the icon is as big as the text it sits in, and like every icon it takes the text colour.',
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
      title: 'Alone',
      description:
        'With no text beside it, give it a `label`: a screen reader then reads the icon as an image with that name. Next to text it stays decorative and hidden.',
      items: [
        {
          props: { name: 'warning', size: 'lg', label: 'Warning' },
          label: 'label="Warning"',
        },
      ],
    },
    {
      title: `The set · ${ICON_NAMES.length} icons`,
      description:
        'Every icon of the design system, by the `name` to pass. Type to find one. An application adds its own with `registerIcons` (see COMPONENTS.md).',
      items: [],
      live: { component: IconSet, source: iconSetSource },
    },
  ],
};
