import { CTitle } from '../../src';
import type { ComponentDemo } from '../types';

export const cTitleDemo: ComponentDemo = {
  name: 'CTitle',
  summary:
    'A heading on the kit’s scale. `level` 1 to 6 picks the size (26, 22, 20, 18, 16, 14 px) and the tag `h1`–`h6`; `tag` sets another tag when the outline needs it. `font="sans"` sets it in the text font for a quieter heading; `size` gives another level’s look (an `h2` that reads as a level 1), or `display` for a home page’s hero title.',
  component: CTitle,
  children: 'Replication policies',
  playgroundProps: { level: 2 },
  examples: [
    {
      title: 'Levels',
      description:
        'Use the level the page’s outline needs: one `1` per page, `2` for its sections, and so on down.',
      alignTop: true,
      items: [1, 2, 3, 4, 5, 6].map((level) => ({
        props: { level },
        children: 'Replication policies',
        label: `level ${level} · ${[26, 22, 20, 18, 16, 14][level - 1]} px`,
        block: true,
      })),
    },
    {
      title: 'Another tag',
      description:
        '`tag` when the page’s outline needs another tag than the level’s: a modal’s title looks like level 5 and is an `h2`; `span` for a title that is not a heading.',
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
      title: 'Accent or text font',
      description:
        '`accent` (the default) is the display font; `sans` is the text font, for a heading that should not stand out.',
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
      title: 'Another level’s look, the display size',
      description:
        '`size` takes the look of another level, or `display`, the design system’s display size, for a home page’s hero title. The tag still follows `level`, or `tag`.',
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
