<script setup lang="ts">
  import { CLogViewer, type LogLine } from '../../../src';

  // A Ceph upgrade's history over two days, times as epoch milliseconds.
  const start = Date.UTC(2026, 10, 23, 22, 58, 4);
  const lines: LogLine[] = [
    [0, 'cephadm', 'upgrade to 19.2.1 started by Anna Berg'],
    [95_000, 'cephadm', 'mgr.fra-1 upgraded'],
    [410_000, 'cephadm', 'mon.fra-1, mon.fra-2, mon.fra-3 upgraded'],
    [1_950_000, 'osd.0', 'restarted on 19.2.1 · 1,204 PGs active+clean'],
    [3_720_000, 'osd.12', 'restarted on 19.2.1 · 1,187 PGs active+clean'],
    [5_400_000, 'rgw.fra-1', 'restarted on 19.2.1'],
    [5_460_000, 'cephadm', 'upgrade to 19.2.1 complete'],
  ].map(([after, source, message], id) => ({
    id,
    time: start + Number(after),
    source: String(source),
    message: String(message),
  }));

  const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

  // `23 Nov 22:58Z`: the date and the UTC time, the same for every reader.
  function utc(time: Date): string {
    const day = String(time.getUTCDate()).padStart(2, '0');
    const clock = time.toISOString().slice(11, 16);

    return `${day} ${MONTHS[time.getUTCMonth()]} ${clock}Z`;
  }
</script>

<template>
  <CLogViewer
    :lines="lines"
    :format="utc"
    :show-filter="false"
    height="auto"
    aria-label="Upgrade of cluster fra-1"
  />
</template>
