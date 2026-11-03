import { CBreadcrumbs } from '../../src';
import type { ComponentDemo } from '../types';

export const cBreadcrumbsDemo: ComponentDemo = {
  name: 'CBreadcrumbs',
  summary:
    'The trail to the current page, given as data. Each step is a `RouterLink` to its page: `to` takes a path or a route by name, as vue-router does. The last step is the current page and never a link. It sits above the title, as the first line of the page (`CPageHeader` places it).',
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
        'Links in the muted ink, lighting on hover; the current page in the strong ink. The slashes are drawn, not read out.',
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
        '`pill` draws a step as a pill, with its icon: the cluster in scope, found at a glance. The line keeps its height, so the page does not move when the pill appears.',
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
        'A step whose name is not known yet (an id still resolving) is a placeholder, read out as loading, until `loading` turns off.',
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
