import { CSkeleton } from '../../src';
import type { ComponentDemo } from '../types';

const PARAGRAPH =
  'Ceph places every object by CRUSH, so a cluster keeps its data spread evenly as disks come and go, without a central table to look things up in.';

export const cSkeletonDemo: ComponentDemo = {
  name: 'CSkeleton',
  summary:
    'A skeleton shows grey placeholder shapes where content will appear once it has loaded. Use it on the first load of a page or a block whose layout is known. Make the shapes the same size as the content, so nothing moves when the content arrives. For an action the user has just taken, use a `CSpinner`, or `CLoading` over a block that is already there. Choose the shape with `type` (`text`, `block` or `round`) and the number of shapes with `repeat`. A wait shorter than 300 ms shows nothing, but the space is kept.',
  component: CSkeleton,
  // A skeleton has no width of its own: it takes its place's.
  playgroundStyle: 'width: min(420px, 100%)',
  playgroundProps: { type: 'text', repeat: 3 },
  examples: [
    {
      title: 'Lines of text',
      description:
        '`type="text"` takes the font size and line height of the place where it stands. Put it where the text will be, and four skeleton lines are exactly as tall as four lines of that text. On the left is body text, on the right a heading, each next to the real text.',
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
      title: 'Lines of different lengths',
      description:
        'Give `width` a list with one value per line, so the paragraph ends unevenly like a real one. The last width repeats for any further lines.',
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
        'Use `block` bars as tall as the rows (`height`), with the same space between them (`gap`), one for each row that will arrive (`repeat`).',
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
        'A `block` sized like the value it stands for; a `block` with `radius` for a pill-shaped tag; and `round` for an avatar, with `height` as its size.',
      items: [
        { props: { width: 64, height: 32 }, label: 'value' },
        { props: { width: 72, height: 20, radius: 999 }, label: 'tag' },
        { props: { type: 'round', height: 40 }, label: 'avatar' },
      ],
    },
  ],
};
