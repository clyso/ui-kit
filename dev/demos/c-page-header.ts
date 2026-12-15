import { CPageHeader } from '../../src';
import type { ComponentDemo } from '../types';

export const cPageHeaderDemo: ComponentDemo = {
  name: 'CPageHeader',
  summary:
    "The page header is the top part of a page: it names the page and holds its main buttons. Use it at the top of every page of the app. It shows the breadcrumbs (`breadcrumbs`), the `title`, which is the only `<h1>` of the page, and one line of `description` that says what the page is for. Put the page's buttons in the `#actions` slot; they go on their own row under the title.",
  component: CPageHeader,
  frames: [
    {
      title: 'Detail page in the app',
      description:
        'A page about one cluster. The breadcrumbs show the cluster as a pill. An avatar stands before the title (`media` slot) and a status tag after it (`status` slot). Under them are the description and a row of buttons (`actions` slot).',
      height: 520,
      query: 'path=/clusters/7&breakpoint=600',
    },
  ],
  examples: [
    {
      title: 'Title only',
      description:
        'Only a `title`, for a top-level page that has nothing above it.',
      items: [{ props: { title: 'Clusters' } }],
    },
    {
      title: 'With breadcrumbs and a description',
      description:
        'Add `breadcrumbs` to show where the page sits in the app, and a `description` to say what the page is for.',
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
