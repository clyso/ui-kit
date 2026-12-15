import { CText } from '../../src';
import type { ComponentDemo } from '../types';

export const cTextDemo: ComponentDemo = {
  name: 'CText',
  summary:
    'Text shows a piece of text in one of the kit\'s text sizes and colours. Use it for all body text instead of setting the font size and colour by hand. Choose the size with `size`: `md` (13 px, the default) is the normal interface text, `sm` is secondary text, `xs` is small details such as a time or a hint, `2xs` is only for tags and charts, and `lg` (15 px) is for paragraphs meant for reading. Sizes follow the density. `tone="muted"` makes secondary text grey, `tone="strong"` makes important text brighter, and `strong` makes it bold. `eyebrow` makes a small capitalized label above a block, and `mono` uses a monospaced font for ids and numbers. It renders a `span` by default; use `tag="p"` for a paragraph.',
  component: CText,
  children: 'Writes stop at the quota.',
  examples: [
    {
      title: 'Sizes',
      description:
        'In cozy density, the sizes are `2xs` 10 px, `xs` 11 px, `sm` 12 px, `md` 13 px (the default) and `lg` 15 px. In compact density each size is one pixel smaller, and in comfortable density one pixel larger, but never smaller than 10 px.',
      alignTop: true,
      items: (['2xs', 'xs', 'sm', 'md', 'lg'] as const).map((size) => ({
        props: { size },
        children: 'Writes stop at the quota.',
        label: size,
        block: true,
      })),
    },
    {
      title: 'Tone and weight',
      description:
        'Use colour, not a slightly smaller size, to show which text matters less. For example, show a name in `strong` and the details under it in `muted`.',
      alignTop: true,
      items: [
        {
          props: { tone: 'strong' },
          children: 'ceph-node-04',
          label: 'strong',
        },
        { props: {}, children: 'ceph-node-04', label: 'default' },
        {
          props: { size: 'xs', tone: 'muted' },
          children: 'Updated 4 min ago',
          label: 'muted',
        },
        { props: { strong: true }, children: '214 OSDs', label: 'bold' },
      ],
    },
    {
      title: 'Eyebrow',
      description:
        '`eyebrow` makes a small label above a block: 10 px capital letters with extra letter spacing, in a muted colour. It ignores `size`.',
      items: [{ props: { eyebrow: true }, children: 'Capacity by tier' }],
    },
    {
      title: 'Mono',
      description:
        '`mono` uses the monospaced font, where all digits have the same width. Use it for ids, versions and numbers in a column.',
      items: [
        { props: { mono: true }, children: 'req-7b4e2f9a-3c1d', label: 'md' },
        {
          props: { mono: true, size: 'sm' },
          children: 'Ceph 18.2.4',
          label: 'sm',
        },
      ],
    },
    {
      title: 'Paragraph',
      description:
        'Use `tag="p"` for a paragraph and `tag="div"` for a block. The default `span` stays inside a line of text. Give a paragraph meant for reading the `lg` size.',
      items: [
        {
          props: { tag: 'p', size: 'lg' },
          children:
            'Object lock keeps every version for 30 days. Deletes wait until then, and the bucket’s size counts every version it keeps.',
          block: true,
        },
      ],
    },
  ],
};
