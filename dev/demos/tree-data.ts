import type { TreeNode } from '../../src';

// Two clusters' buckets with their prefixes, as an object browser lists
// them: sizes on the right, newest data first.
export const BUCKETS: TreeNode[] = [
  {
    key: 'photos-frankfurt',
    label: 'photos-frankfurt',
    suffix: '1.2 M obj',
    children: [
      {
        key: 'photos-frankfurt/2026/',
        label: '2026/',
        suffix: '847 GiB',
        children: [
          {
            key: 'photos-frankfurt/2026/05/',
            label: '05/',
            suffix: '412 GiB',
            children: [
              {
                key: 'photos-frankfurt/2026/05/wedding-berg.tar',
                label: 'wedding-berg.tar',
                suffix: '388 GiB',
              },
              {
                key: 'photos-frankfurt/2026/05/index.json',
                label: 'index.json',
                suffix: '24 KiB',
              },
            ],
          },
          {
            key: 'photos-frankfurt/2026/04/',
            label: '04/',
            suffix: '435 GiB',
            children: [],
          },
        ],
      },
      {
        key: 'photos-frankfurt/thumbs/',
        label: 'thumbs/',
        suffix: '128 GiB',
        children: [
          {
            key: 'photos-frankfurt/thumbs/manifest.csv',
            label: 'manifest.csv',
            suffix: '12 MiB',
          },
        ],
      },
    ],
  },
  {
    key: 'backups-stockholm',
    label: 'backups-stockholm',
    suffix: '412 K obj',
    children: [
      {
        key: 'backups-stockholm/postgres/',
        label: 'postgres/',
        suffix: '310 GiB',
        children: [
          {
            key: 'backups-stockholm/postgres/2026-11-12.dump',
            label: '2026-11-12.dump',
            suffix: '41 GiB',
          },
          {
            key: 'backups-stockholm/postgres/2026-11-13.dump',
            label: '2026-11-13.dump',
            suffix: '42 GiB',
          },
        ],
      },
    ],
  },
  {
    key: 'legacy-archive',
    label: 'legacy-archive',
    suffix: 'read-only',
    disabled: true,
    children: [
      {
        key: 'legacy-archive/2019/',
        label: '2019/',
        suffix: '2.1 TiB',
      },
    ],
  },
];

// Who runs each bucket above, and on which cluster.
export const BUCKET_OWNERS: Record<string, { owner: string; cluster: string }> =
  {
    'photos-frankfurt': { owner: 'Anna Berg', cluster: 'ceph-fra-01' },
    'backups-stockholm': { owner: 'Jonas Weber', cluster: 'ceph-sto-02' },
    'legacy-archive': { owner: 'Jonas Weber', cluster: 'ceph-fra-01' },
  };
