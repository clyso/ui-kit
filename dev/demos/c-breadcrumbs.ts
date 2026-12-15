import { CBreadcrumbs } from '../../src';
import type { ComponentDemo } from '../types';

export const cBreadcrumbsDemo: ComponentDemo = {
  name: 'CBreadcrumbs',
  summary:
    'Breadcrumbs show where the current page sits in the app: the chain of pages from the top level down to this one. Each step except the last is a link, so the user can go back up one or more levels. Use them on pages that are deeper than one level. Pass `items`, where each step has a `label` and, to make it a link, a `to` (a path or a named route). The last step is the current page and is never a link. Breadcrumbs go above the page title, as the first line of the page; `CPageHeader` puts them there for you.',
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
      title: 'Basic trail',
      description:
        'Every step except the last has a `to`, which is a path or a named route. The last step is the page the user is on.',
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
      title: 'A level without a page',
      description:
        'A step without `to` is plain text. Use it for a level that only groups the pages under it and has no page of its own.',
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
      title: 'Highlighting the main object',
      description:
        'Set `pill` and an `icon` on the step that names the object the page is about, such as the current cluster. It is drawn as a pill, so the user finds it at a glance.',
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
      title: 'Loading step',
      description:
        'A step with `loading` shows a placeholder while its name is not known yet, for example while an id is being resolved to a name. When the name arrives, set its `label` and remove `loading`.',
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
