import type { NotificationItem } from '../../src';

// Times from now, so Today and Yesterday read as they would.
function at(daysAgo: number, hours: number, minutes: number): Date {
  const date = new Date();

  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);

  return date;
}

export function notifications(): NotificationItem[] {
  const now = new Date();
  // Today's events before the current minute, however early it is.
  const today = (back: number) => new Date(now.getTime() - back * 60_000);

  return [
    {
      key: 'quorum',
      type: 'error',
      title: 'Quorum lost on vienna-edge-2',
      description: '2 of 5 monitors reachable · writes failing',
      time: today(4),
      href: '#/CNotificationCenter',
    },
    {
      key: 'lag',
      type: 'warning',
      title: 'Replication lag climbing on stockholm-1',
      description: '14.7 s · throughput 198 MiB/s',
      time: today(30),
    },
    {
      key: 'mention',
      type: 'mention',
      title: 'Anna Berg mentioned you in Q2 capacity review',
      description: '“…can you confirm the 412 GiB number?”',
      time: today(95),
    },
    {
      key: 'migration',
      type: 'success',
      title: 'Migration m-7d4f finished',
      description: '412 GiB · 1.2 M objects · no errors',
      time: today(160),
    },
    {
      key: 'report',
      type: 'info',
      title: 'Scheduled report weekly-capacity ready',
      description: '3 clusters · 18 buckets · 2.4 PiB',
      time: at(1, 9, 0),
      read: true,
    },
    {
      key: 'upgrade',
      type: 'success',
      title: 'Cluster frankfurt-1 upgraded to v18.2.4',
      description: 'no downtime · 412 OSDs reconverged',
      time: at(1, 22, 14),
      read: true,
    },
    {
      key: 'nearfull',
      type: 'warning',
      title: 'OSD 37 on stockholm-1 nearly full',
      description: '86 % used · rebalancing scheduled',
      time: at(4, 16, 2),
      read: true,
    },
  ];
}
