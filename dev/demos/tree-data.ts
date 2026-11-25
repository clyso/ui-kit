import type { TreeNode } from '../../src';

// Two clusters' buckets with their prefixes, as an object browser lists
// them: sizes on the right, newest data first.
export const BUCKETS: TreeNode[] = [
  {
    key: 'photos-frankfurt',
    label: 'photos-frankfurt',
    meta: '1.2 M obj',
    children: [
      {
        key: 'photos-frankfurt/2026/',
        label: '2026/',
        meta: '847 GiB',
        children: [
          {
            key: 'photos-frankfurt/2026/05/',
            label: '05/',
            meta: '412 GiB',
            children: [
              {
                key: 'photos-frankfurt/2026/05/wedding-berg.tar',
                label: 'wedding-berg.tar',
                meta: '388 GiB',
              },
              {
                key: 'photos-frankfurt/2026/05/index.json',
                label: 'index.json',
                meta: '24 KiB',
              },
            ],
          },
          {
            key: 'photos-frankfurt/2026/04/',
            label: '04/',
            meta: '435 GiB',
            children: [],
          },
        ],
      },
      {
        key: 'photos-frankfurt/thumbs/',
        label: 'thumbs/',
        meta: '128 GiB',
        children: [
          {
            key: 'photos-frankfurt/thumbs/manifest.csv',
            label: 'manifest.csv',
            meta: '12 MiB',
          },
        ],
      },
    ],
  },
  {
    key: 'backups-stockholm',
    label: 'backups-stockholm',
    meta: '412 K obj',
    children: [
      {
        key: 'backups-stockholm/postgres/',
        label: 'postgres/',
        meta: '310 GiB',
        children: [
          {
            key: 'backups-stockholm/postgres/2026-11-12.dump',
            label: '2026-11-12.dump',
            meta: '41 GiB',
          },
          {
            key: 'backups-stockholm/postgres/2026-11-13.dump',
            label: '2026-11-13.dump',
            meta: '42 GiB',
          },
        ],
      },
    ],
  },
  {
    key: 'legacy-archive',
    label: 'legacy-archive',
    meta: 'read-only',
    disabled: true,
    children: [
      {
        key: 'legacy-archive/2019/',
        label: '2019/',
        meta: '2.1 TiB',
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
