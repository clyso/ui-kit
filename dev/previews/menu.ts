import type { SidebarGroup } from '../../src';

// The fleet scope of the supercompute console, as a menu to look at.
export const PREVIEW_MENU: SidebarGroup[] = [
  {
    key: 'fleet',
    label: 'Fleet',
    children: [
      {
        key: 'clusters',
        label: 'Clusters',
        icon: 'fleet',
        to: '/clusters',
        count: 12,
      },
      {
        key: 'servers',
        label: 'Servers',
        icon: 'server',
        to: '/servers',
        count: 1284,
      },
      {
        key: 'profiles',
        label: 'Profiles',
        icon: 'profiles',
        to: '/profiles',
        count: 9,
      },
      { key: 'audit', label: 'Audit', icon: 'audit', to: '/audit' },
    ],
  },
  {
    key: 'more',
    label: 'More',
    children: [
      {
        key: 'tasks',
        label: 'Tasks',
        icon: 'clock',
        to: '/tasks',
        count: 2,
        countStyle: 'chip',
      },
      { key: 'alerts', label: 'Alerts', icon: 'bell', to: '/alerts' },
    ],
  },
  {
    key: 'console',
    label: 'Console',
    pinned: true,
    children: [
      {
        key: 'support',
        label: 'Support',
        icon: 'headset',
        to: '/support',
        count: 1,
        countStyle: 'chip',
      },
      {
        key: 'subscription',
        label: 'Subscription',
        icon: 'tag',
        to: '/subscription',
      },
      { key: 'logs', label: 'Logs', icon: 'logs', to: '/logs' },
      {
        key: 'docs',
        label: 'Docs',
        icon: 'file',
        href: 'https://docs.clyso.com',
        external: true,
      },
    ],
  },
];

// The same menu with the scope's groups folding under their headings;
// Console, at the foot, stays open.
export const FOLDING_MENU: SidebarGroup[] = PREVIEW_MENU.map((group) =>
  group.pinned ? group : { ...group, collapsible: true },
);
