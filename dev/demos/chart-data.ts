import type { BarItem, LineSeries, StackItem } from '../../src';

/** 25 readings, one per hour of a day, 00:00 to 24:00. */
export const HOURS = Array.from(
  { length: 25 },
  (_, hour) => `${String(hour).padStart(2, '0')}:00`,
);

/** The same readings as times: 9 December 2026, 00:00 to 24:00, local. */
export const HOUR_TIMES = HOURS.map((_, hour) =>
  new Date(2026, 11, 9, hour).getTime(),
);

// Throughput of three clusters over a working day: quiet at night, a peak
// after lunch when the nightly exports from Stockholm land.
function day(base: number, peak: number, wobble: number): number[] {
  return HOURS.map((_, hour) => {
    const office = Math.max(0, Math.sin(((hour - 6) / 16) * Math.PI));
    const noise = Math.sin(hour * 1.7 + base) * wobble;

    return Math.round(base + office * (peak - base) + noise);
  });
}

export const THROUGHPUT: LineSeries[] = [
  { name: 'Frankfurt', data: day(160, 680, 24) },
  { name: 'Stockholm', data: day(100, 450, 18) },
  { name: 'Vienna', data: day(40, 340, 12) },
];

/** IOPS of five pools over the same day: the NVMe pool takes the most. */
export const POOL_IOPS: LineSeries[] = [
  { name: 'nvme-stockholm', data: day(4100, 14800, 700) },
  { name: 'ssd-frankfurt', data: day(2400, 9800, 500) },
  { name: 'hdd-frankfurt', data: day(1200, 5200, 300) },
  { name: 'scratch', data: day(600, 3100, 250) },
  { name: 'archive', data: day(150, 600, 60) },
];

/** p99 latency of the gateways over the same day, in ms: a slow afternoon in Frankfurt. */
export const GATEWAY_LATENCY: LineSeries[] = [
  {
    name: 'rgw.frankfurt',
    data: HOURS.map(
      (_, hour) => 18 + ((hour * 7) % 11) + (hour > 13 && hour < 17 ? 40 : 0),
    ),
  },
  {
    name: 'rgw.stockholm',
    data: HOURS.map((_, hour) => 22 + ((hour * 5) % 9)),
  },
];

/** Vienna's exporter was down 09:00–11:00: no readings, not zeros. */
export const WITH_GAP: LineSeries[] = [
  {
    name: 'Vienna',
    data: day(40, 340, 12).map((value, hour) =>
      hour >= 9 && hour <= 11 ? null : value,
    ),
  },
];

export const BUCKET_SIZES: BarItem[] = [
  { label: 'photos-frankfurt', value: 847, href: 'CBarChart' },
  { label: 'backups-stockholm', value: 412, href: 'CBarChart' },
  { label: 'video-raw-anna-berg', value: 318, href: 'CBarChart' },
  { label: 'logs-vienna', value: 128, href: 'CBarChart' },
  { label: 'exports-jonas-weber', value: 64, href: 'CBarChart' },
  { label: 'thumbs', value: 22, href: 'CBarChart' },
];

/** Read and written per bucket over the last 24 h, in GiB. */
export const BUCKET_TRAFFIC: BarItem[] = [
  { label: 'photos-frankfurt', value: [1840, 312], href: 'CBarChart' },
  { label: 'backups-stockholm', value: [96, 1420], href: 'CBarChart' },
  { label: 'video-raw-anna-berg', value: [722, 655], href: 'CBarChart' },
  { label: 'logs-vienna', value: [208, 940], href: 'CBarChart' },
  { label: 'exports-jonas-weber', value: [530, 41], href: 'CBarChart' },
];

export const POOLS: StackItem[] = [
  { label: 'hdd-frankfurt', value: 812 },
  { label: 'ssd-frankfurt', value: 336 },
  { label: 'nvme-stockholm', value: 168 },
  { label: 'archive', value: 52 },
  { label: 'scratch', value: 32 },
];

export const OBJECT_SIZES: StackItem[] = [
  { label: '< 1 MiB', value: 504_000 },
  { label: '1–10 MiB', value: 336_000 },
  { label: '10–100 MiB', value: 216_000 },
  { label: '100 MiB – 1 GiB', value: 96_000 },
  { label: '> 1 GiB', value: 48_000 },
];

/** A week of replication volume, GiB per hour: busy office hours, quiet weekend. */
export const REPLICATION: number[][] = Array.from({ length: 7 }, (_, d) =>
  Array.from({ length: 24 }, (_hour, h) => {
    const weekend = d >= 5;
    const office = h >= 8 && h <= 18 ? 1 : h >= 22 || h <= 2 ? 0.6 : 0.1;
    const level = weekend ? office * 0.2 : office;

    return Math.round(level * (40 + ((d * 7 + h * 3) % 9) * 6));
  }),
);

/** Objects written per day over the last eight weeks, in millions. */
export const WEEKS: number[][] = Array.from({ length: 8 }, (_, w) =>
  Array.from({ length: 7 }, (_day, d) =>
    d >= 5 ? (w + d) % 3 : 6 + ((w * 5 + d * 3) % 7) + (w === 5 ? 9 : 0),
  ),
);

export const WEEK_LABELS = Array.from(
  { length: 8 },
  (_, w) => `Wk ${String(41 + w)}`,
);

/** Every bucket of the tenant, more than a chart shows. */
export const ALL_BUCKETS: BarItem[] = [
  ...BUCKET_SIZES,
  { label: 'ml-datasets', value: 290 },
  { label: 'archive-2025', value: 205 },
  { label: 'cdn-assets', value: 96 },
  { label: 'mail-backups', value: 51 },
  { label: 'ci-artifacts', value: 38 },
  { label: 'tmp-uploads', value: 0 },
];
