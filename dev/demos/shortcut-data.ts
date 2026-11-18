import type { ShortcutGroup } from '../../src';

// As an app would build them from its route table and the page's actions.
export const SHORTCUTS: ShortcutGroup[] = [
  {
    title: 'Global',
    items: [
      { label: 'Open command palette', keys: 'mod+k' },
      { label: 'Show shortcuts', keys: '?' },
      { label: 'Toggle theme', keys: 'mod+shift+t' },
      { label: 'Cancel · close', keys: 'esc' },
    ],
  },
  {
    title: 'Navigate',
    items: [
      { label: 'Clusters', keys: 'g c' },
      { label: 'Buckets', keys: 'g b' },
      { label: 'Nodes', keys: 'g n' },
      { label: 'Replication policies', keys: 'g r' },
      { label: 'Settings', keys: 'g s' },
    ],
  },
  {
    title: 'On this page',
    items: [
      { label: 'Edit cluster', keys: 'e' },
      { label: 'Drain a node', keys: 'd' },
      { label: 'View YAML', keys: 'y' },
      { label: 'Refresh data', keys: 'r' },
      { label: 'Delete cluster', keys: 'shift+backspace' },
    ],
  },
];
