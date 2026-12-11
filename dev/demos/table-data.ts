/** Buckets on the clusters, for the table examples. */
export interface Bucket {
  id: string;
  name: string;
  cluster: string;
  city: string;
  /** Empty while no one owns it: a table shows a dash. */
  owner: string;
  objects: number;
  sizeGb: number;
  versioning: boolean;
  status: 'healthy' | 'syncing' | 'degraded' | 'offline';
  updated: string;
}

export const BUCKETS: Bucket[] = [
  {
    id: 'b-7d4f01',
    name: 'Photos',
    cluster: 'Production',
    city: 'Frankfurt',
    owner: 'Anna Schmidt',
    objects: 1_204_331,
    sizeGb: 412.6,
    versioning: true,
    status: 'healthy',
    updated: '2026-11-09 09:12',
  },
  {
    id: 'b-1a9c22',
    name: 'Invoices',
    cluster: 'Production',
    city: 'Frankfurt',
    owner: 'Ben Carter',
    objects: 88_120,
    sizeGb: 19.4,
    versioning: true,
    status: 'syncing',
    updated: '2026-11-09 08:47',
  },
  {
    id: 'b-c3e817',
    name: 'Backups',
    cluster: 'Backup',
    city: 'Stockholm',
    owner: 'Elena Rossi',
    objects: 3_512,
    sizeGb: 2_048,
    versioning: false,
    status: 'healthy',
    updated: '2026-11-08 23:05',
  },
  {
    id: 'b-90b4d3',
    name: 'Logs',
    cluster: 'Analytics',
    city: 'Stockholm',
    owner: 'David Kim',
    objects: 9_771_045,
    sizeGb: 880.1,
    versioning: false,
    status: 'degraded',
    updated: '2026-11-09 09:30',
  },
  {
    id: 'b-44f0aa',
    name: 'Videos',
    cluster: 'Media',
    city: 'New York',
    owner: 'Chloé Martin',
    objects: 15_902,
    sizeGb: 3_310.5,
    versioning: true,
    status: 'offline',
    updated: '2026-11-07 17:41',
  },
  {
    id: 'b-5e2b60',
    name: 'Reports',
    cluster: 'Staging',
    city: 'Frankfurt',
    owner: '',
    objects: 640,
    sizeGb: 0.8,
    versioning: false,
    status: 'healthy',
    updated: '2026-11-06 11:20',
  },
];

export const STATUS_TAGS = {
  healthy: { color: 'success', label: 'Healthy' },
  syncing: { color: 'info', label: 'Syncing' },
  degraded: { color: 'warning', label: 'Degraded' },
  offline: { color: 'error', label: 'Offline' },
} as const;

export function formatSize(gb: unknown): string {
  const value = Number(gb);

  return value >= 1000
    ? `${(value / 1000).toFixed(1)} TB`
    : `${value.toFixed(1)} GB`;
}
