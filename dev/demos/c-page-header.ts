import { CPageHeader } from '../../src';
import type { ComponentDemo } from '../types';

export const cPageHeaderDemo: ComponentDemo = {
  name: 'CPageHeader',
  summary:
    "The top of every page: the trail (`breadcrumbs`), the `title` (the page's one h1), one line of `description` saying what the page is for, and the page's buttons in `#actions`, on a row under the title.",
  component: CPageHeader,
  frames: [
    {
      title: 'In the app',
      description:
        'A detail page: the trail with the cluster as a pill, an avatar before the title (`media` slot), a status tag after it (`status`), the description, and the buttons on a row below (`actions`).',
      height: 520,
      query: 'path=/clusters/7&breakpoint=600',
    },
  ],
  examples: [
    {
      title: 'Title alone',
      description: 'Only `title`: a top-level page with nothing above it.',
      items: [{ props: { title: 'Clusters' } }],
    },
    {
      title: 'With a trail and a description',
      items: [
        {
          props: {
            title: 'Users',
            description: 'Who can reach the object store, and with which keys.',
            breadcrumbs: [{ label: 'S3 Management' }, { label: 'Users' }],
          },
        },
      ],
    },
  ],
};
