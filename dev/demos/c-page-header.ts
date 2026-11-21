import { CPageHeader } from '../../src';
import type { ComponentDemo } from '../types';

export const cPageHeaderDemo: ComponentDemo = {
  name: 'CPageHeader',
  summary:
    "The top of every page: the trail, the title (the page's one h1), one grey line saying what the page is for, and the page's buttons on their own row under it, never to the right of the title.",
  component: CPageHeader,
  frames: [
    {
      title: 'In the app',
      description:
        'A detail page: the trail with the cluster as a pill, an avatar before the title (`media` slot), a status tag after it (`status`), the description, and the buttons on a row below (`actions`). Why below: on a wide screen buttons right of the title end up a screen away from it, and on a laptop they wrap in odd places.',
      height: 520,
      query: 'path=/clusters/7&breakpoint=600',
    },
  ],
  examples: [
    {
      title: 'Title alone',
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
