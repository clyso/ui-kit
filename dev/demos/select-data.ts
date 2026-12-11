import type { SelectEntry } from '../../src';

/** Cities to keep data in, grouped, one without capacity. */
export const CITIES: SelectEntry[] = [
  {
    type: 'group',
    key: 'europe',
    label: 'Europe',
    children: [
      { value: 'frankfurt', label: 'Frankfurt' },
      { value: 'london', label: 'London' },
      { value: 'stockholm', label: 'Stockholm' },
    ],
  },
  {
    type: 'group',
    key: 'americas',
    label: 'Americas',
    children: [
      { value: 'new-york', label: 'New York' },
      { value: 'sao-paulo', label: 'São Paulo', disabled: true },
    ],
  },
];

/** Teammates, by name. */
export const PEOPLE: SelectEntry[] = [
  { value: 'anna', label: 'Anna Schmidt' },
  { value: 'ben', label: 'Ben Carter' },
  { value: 'chloe', label: 'Chloé Martin' },
  { value: 'david', label: 'David Kim' },
  { value: 'elena', label: 'Elena Rossi' },
];

/** Clusters to switch between: the pinned ones first. */
export const CLUSTERS: SelectEntry[] = [
  {
    type: 'group',
    key: 'pinned',
    label: 'Pinned',
    children: [
      { value: 'production', label: 'Production' },
      { value: 'staging', label: 'Staging' },
    ],
  },
  {
    type: 'group',
    key: 'all',
    label: 'All clusters',
    children: [
      { value: 'analytics', label: 'Analytics' },
      { value: 'archive', label: 'Archive' },
      { value: 'backup', label: 'Backup' },
      { value: 'media', label: 'Media' },
      { value: 'lab', label: 'Lab', disabled: true },
    ],
  },
];

/** The same cities with their country as each row's `description`. */
export const CITIES_IN_COUNTRIES: SelectEntry[] = [
  {
    type: 'group',
    key: 'europe',
    label: 'Europe',
    children: [
      { value: 'frankfurt', label: 'Frankfurt', description: 'Germany' },
      { value: 'london', label: 'London', description: 'United Kingdom' },
      { value: 'stockholm', label: 'Stockholm', description: 'Sweden' },
    ],
  },
  {
    type: 'group',
    key: 'americas',
    label: 'Americas',
    children: [
      { value: 'new-york', label: 'New York', description: 'United States' },
      {
        value: 'sao-paulo',
        label: 'São Paulo',
        description: 'No capacity',
        disabled: true,
      },
    ],
  },
];

/** Storage kinds, each with its icon. */
export const STORAGE: SelectEntry[] = [
  { value: 'disk-ssd', label: 'SSD', icon: 'disk-ssd' },
  { value: 'disk-hdd', label: 'HDD', icon: 'disk-hdd' },
  { value: 'archive', label: 'Archive', icon: 'archive' },
  { value: 'database', label: 'Database', icon: 'database' },
];

const CEPH_CLUSTERS = [
  'ceph-fra',
  'ceph-ams',
  'ceph-sto',
  'ceph-lis',
  'ceph-waw',
];
const PURPOSES = [
  'photos',
  'invoices',
  'backups',
  'logs',
  'videos',
  'reports',
  'archive',
  'models',
];

/**
 * 5,000 buckets, a thousand on each of five clusters, with their size;
 * made the same way on every load.
 */
export const MANY_BUCKETS: SelectEntry[] = CEPH_CLUSTERS.map((cluster, at) => ({
  type: 'group',
  key: cluster,
  label: cluster,
  children: Array.from({ length: 1000 }, (_, i) => {
    const n = at * 1000 + i;
    const name = `${PURPOSES[n % PURPOSES.length]}-${String(n + 1).padStart(4, '0')}`;

    return {
      value: name,
      label: name,
      description: `${(((n * 7919) % 9000) / 10 + 1).toFixed(1)} GiB`,
    };
  }),
}));

/** 5,000 OSDs on a hundred hosts, fifty each; every 97th is out. */
export const MANY_OSDS: SelectEntry[] = Array.from(
  { length: 5000 },
  (_, n) => ({
    value: `osd.${n}`,
    label: `osd.${n}`,
    description: `ceph-fra-${String(Math.floor(n / 50) + 1).padStart(3, '0')}`,
    disabled: n % 97 === 96,
  }),
);
