import { CSkeleton } from '../../src';
import type { ComponentDemo } from '../types';

const PARAGRAPH =
  'Ceph places every object by CRUSH, so a cluster keeps its data spread evenly as disks come and go, without a central table to look things up in.';

export const cSkeletonDemo: ComponentDemo = {
  name: 'CSkeleton',
  summary:
    'Shapes standing in for content still arriving, on a page whose layout is known. Size them like that content so nothing moves when it lands. For an action the user just took, use `CSpinner`, or `CLoading` over a block already there. A wait under 300 ms shows nothing, and the space is held.',
  component: CSkeleton,
  // A skeleton has no width of its own: it takes its place's.
  playgroundStyle: 'width: min(420px, 100%)',
  playgroundProps: { type: 'text', repeat: 3 },
  examples: [
    {
      title: 'Text that matches its type',
      description:
        '`type="text"` takes the font size and line height of where it stands. Put it where the text will be: four skeleton lines are as tall as four lines of that text. Left, body text; right, a heading. Each beside the real text.',
      items: [
        {
          props: { type: 'text', repeat: 4, width: 260 },
          context: {
            text: PARAGRAPH,
            style:
              'display: grid; grid-template-columns: repeat(auto-fill, 260px); gap: 24px; align-items: start; font-size: 13px; line-height: 20px',
          },
        },
        {
          props: { type: 'text', repeat: 2, width: 260 },
          context: {
            text: 'Placement groups by pool and OSD',
            style:
              'display: grid; grid-template-columns: repeat(auto-fill, 260px); gap: 24px; align-items: start; font-family: var(--font-display); font-size: 20px; line-height: 28px',
          },
        },
      ],
    },
    {
      title: 'A ragged edge',
      description:
        'Give `width` a list, one per line, and the paragraph ends as real ones do. The last width repeats for any further lines.',
      items: [
        {
          props: {
            type: 'text',
            repeat: 4,
            width: ['100%', '94%', '97%', '52%'],
          },
          // The item spans the card, so the bars' percentages have a width.
          block: true,
          context: {
            style:
              'display: block; width: min(360px, 100%); font-size: 13px; line-height: 20px',
          },
        },
      ],
    },
    {
      title: 'Rows of a list',
      description:
        '`block` bars as tall as the rows (`height`) and as far apart (`gap`), one per row that will arrive (`repeat`).',
      items: [
        {
          props: { repeat: 4, height: 40, gap: 2 },
          block: true,
          context: { style: 'display: block; width: min(360px, 100%)' },
        },
      ],
    },
    {
      title: 'A value, a tag, an avatar',
      description:
        'A `block` sized like the value it stands for; with `radius` for a pill-shaped tag; `round` for an avatar, as big as it (`height`).',
      items: [
        { props: { width: 64, height: 32 }, label: 'value' },
        { props: { width: 72, height: 20, radius: 999 }, label: 'tag' },
        { props: { type: 'round', height: 40 }, label: 'avatar' },
      ],
    },
  ],
};
