import { CBreadcrumbs } from '../../src';
import type { ComponentDemo } from '../types';

export const cBreadcrumbsDemo: ComponentDemo = {
  name: 'CBreadcrumbs',
  summary:
    'The trail to the current page. Give it `items`, each a `label` and a `to`: a path or a named route, which makes the step a link. The last step is the current page and never a link. It sits above the title, as the first line of the page (`CPageHeader` places it).',
  component: CBreadcrumbs,
  playgroundProps: {
    items: [
      { label: 'Fleet', to: { name: 'fleet' } },
      { label: 'Clusters', to: { name: 'clusters' } },
      {
        label: 'ceph-prod-1',
        to: { name: 'cluster', params: { id: 7 } },
        pill: true,
        icon: 'cluster',
      },
      { label: 'Overview' },
    ],
  },
  examples: [
    {
      title: 'A trail',
      description:
        'Each step but the last has a `to`, a path or a named route; the last is the page the user is on.',
      items: [
        {
          props: {
            items: [
              { label: 'Fleet', to: { name: 'fleet' } },
              { label: 'Tasks', to: '/tasks' },
              { label: 'New task' },
            ],
          },
        },
      ],
    },
    {
      title: 'A level with no page',
      description:
        'A step with no `to` is plain text, for a level that only groups the pages under it.',
      items: [
        {
          props: {
            items: [
              { label: 'S3 Management' },
              { label: 'Users', to: { name: 's3-users' } },
              { label: 'alice' },
            ],
          },
        },
      ],
    },
    {
      title: 'The thing the page is about',
      description:
        '`pill` with an `icon` marks the step the page is about, such as the cluster in scope, so it is found at a glance.',
      items: [
        {
          props: {
            items: [
              { label: 'Fleet', to: { name: 'fleet' } },
              { label: 'Clusters', to: { name: 'clusters' } },
              {
                label: 'ceph-prod-1',
                to: { name: 'cluster', params: { id: 7 } },
                pill: true,
                icon: 'cluster',
              },
              { label: 'Overview' },
            ],
          },
        },
      ],
    },
    {
      title: 'Still loading',
      description:
        'A step with `loading` shows a placeholder while its name is not known yet (an id still resolving). Set its `label` and drop `loading` once it is.',
      items: [
        {
          props: {
            items: [
              { label: 'Users', to: { name: 's3-users' } },
              { label: '', loading: true },
              { label: 'Edit' },
            ],
          },
        },
      ],
    },
  ],
};
