import type { TreeNode } from '../../src';

function osds(host: string, from: number, sizes: string[]): TreeNode[] {
  return sizes.map((size, at) => ({
    key: `osd.${from + at}`,
    label: `osd.${from + at}`,
    icon: 'disk-ssd',
    suffix: size,
    data: { host },
  }));
}

// A small cluster's CRUSH map: the root, two racks, their hosts and OSDs,
// as `ceph osd tree` lists them. One OSD is out and cannot be picked.
export const CRUSH: TreeNode[] = [
  {
    key: 'default',
    label: 'default',
    icon: 'cluster',
    suffix: 'root',
    children: [
      {
        key: 'rack-1',
        label: 'rack-1',
        icon: 'server',
        suffix: 'rack',
        children: [
          {
            key: 'ceph-fra-01',
            label: 'ceph-fra-01',
            icon: 'server',
            suffix: 'host',
            children: osds('ceph-fra-01', 0, ['3.5 TiB', '3.5 TiB', '3.5 TiB']),
          },
          {
            key: 'ceph-fra-02',
            label: 'ceph-fra-02',
            icon: 'server',
            suffix: 'host',
            children: [
              ...osds('ceph-fra-02', 3, ['3.5 TiB', '3.5 TiB']),
              {
                key: 'osd.5',
                label: 'osd.5',
                icon: 'disk-ssd',
                suffix: 'out',
                disabled: true,
              },
            ],
          },
        ],
      },
      {
        key: 'rack-2',
        label: 'rack-2',
        icon: 'server',
        suffix: 'rack',
        children: [
          {
            key: 'ceph-fra-03',
            label: 'ceph-fra-03',
            icon: 'server',
            suffix: 'host',
            children: osds('ceph-fra-03', 6, ['7 TiB', '7 TiB', '7 TiB']),
          },
          {
            key: 'ceph-fra-04',
            label: 'ceph-fra-04',
            icon: 'server',
            suffix: 'host',
            children: osds('ceph-fra-04', 9, ['7 TiB', '7 TiB', '7 TiB']),
          },
        ],
      },
    ],
  },
];
