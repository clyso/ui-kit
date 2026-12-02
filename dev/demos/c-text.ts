import { CText } from '../../src';
import type { ComponentDemo } from '../types';

export const cTextDemo: ComponentDemo = {
  name: 'CText',
  summary:
    'Text on the kit’s scale, instead of a size and a colour set by hand. `md` 13 px by default, for the interface; one step down, `sm`, is secondary, two, `xs`, is meta; `2xs` only in a tag or on a chart; `lg` 15 px only for a paragraph to read. `tone="muted"` greys what is secondary, `tone="strong"` brightens what must stand out, `strong` makes it bold. `eyebrow` for a small capital label over a block, `mono` for an id or a number. A `span` by default; `tag="p"` for a paragraph. Sizes follow the density.',
  component: CText,
  children: 'Writes stop at the quota.',
  examples: [
    {
      title: 'Sizes',
      description:
        'In cozy: `2xs` 10 px, `xs` 11 px, `sm` 12 px, `md` 13 px (the default), `lg` 15 px. Compact takes each a pixel smaller, comfortable a pixel larger, never under 10 px.',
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
        'Smaller text is told apart by its colour, not by the pixel: a name in `strong`, its meta in `muted` under it.',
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
        'A label over a block: 10 px capitals, spaced, muted. It takes no `size`.',
      items: [{ props: { eyebrow: true }, children: 'Capacity by tier' }],
    },
    {
      title: 'Mono',
      description:
        'The monospaced font with even digits: ids, versions, numbers in a column.',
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
      title: 'A paragraph',
      description:
        '`tag="p"` for a paragraph, `div` for a block; a `span` sits in a line. A paragraph to read takes `lg`.',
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
