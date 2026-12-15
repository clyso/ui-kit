import { CTitle } from '../../src';
import type { ComponentDemo } from '../types';

export const cTitleDemo: ComponentDemo = {
  name: 'CTitle',
  summary:
    'Title is a heading in one of the kit\'s heading sizes. Use it for every heading on a page, in a card or in a dialog, instead of styling an `<h1>`–`<h6>` by hand. `level`, from 1 to 6, sets both the size (26, 22, 20, 18, 16 or 14 px) and the HTML tag (`h1`–`h6`). When the page structure needs a different tag, set it with `tag`. `font="sans"` uses the text font for a quieter heading. `size` gives the heading the look of another level, for example an `h2` that looks like level 1, or `display` for the large title at the top of a home page.',
  component: CTitle,
  children: 'Replication policies',
  playgroundProps: { level: 2 },
  examples: [
    {
      title: 'Levels',
      description:
        'Choose the level from the structure of the page: one level `1` per page, level `2` for its sections, and so on down.',
      alignTop: true,
      items: [1, 2, 3, 4, 5, 6].map((level) => ({
        props: { level },
        children: 'Replication policies',
        label: `level ${level} · ${[26, 22, 20, 18, 16, 14][level - 1]} px`,
        block: true,
      })),
    },
    {
      title: 'Different tag',
      description:
        'Use `tag` when the page structure needs a different tag than the level gives. For example, the title of a modal looks like level 5 but is an `h2`. Use `span` for a title that is not a heading.',
      alignTop: true,
      items: [
        {
          props: { level: 5, tag: 'h2' },
          children: 'Pause replication?',
          label: 'level 5 · h2',
          block: true,
        },
        {
          props: { level: 6, tag: 'span' },
          children: 'Trust ledger',
          label: 'level 6 · span',
          block: true,
        },
      ],
    },
    {
      title: 'Accent font or text font',
      description:
        '`accent` (the default) uses the display font. `sans` uses the text font, for a heading that should not stand out.',
      alignTop: true,
      items: [
        {
          props: { level: 3 },
          children: 'Cluster health',
          label: 'accent',
          block: true,
        },
        {
          props: { level: 3, font: 'sans' },
          children: 'Cluster health',
          label: 'sans',
          block: true,
        },
      ],
    },
    {
      title: 'Look of another level, and the display size',
      description:
        "`size` gives the heading the look of another level. `display` is the design system's largest size, for the big title at the top of a home page. The tag still comes from `level`, or from `tag` if it is set.",
      items: [
        {
          props: { level: 1, size: 'display' },
          children: 'Good morning',
          label: 'level 1 · size display',
          block: true,
        },
      ],
    },
  ],
};
