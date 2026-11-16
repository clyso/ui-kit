import type { LogLevel, LogLine } from '../../src';

const SOURCES = ['migration', 'worker-1', 'worker-3', 'osd.12', 'rgw.fra-1'];

const MESSAGES: [LogLevel, string][] = [
  ['info', 'part-{n}.bin uploaded · 64 MiB · {ms} ms'],
  ['info', '{n} / 847 GiB transferred · 412 MiB/s'],
  ['debug', 'heartbeat from osd.{osd} · lag {ms} ms'],
  ['info', 'checkpoint saved · cursor=videos-raw-2026/part-{n}'],
  ['warn', 'retry 2/5 on part-{n}.bin · timeout after 30 s'],
  ['error', 'part-{n}.bin: 503 SlowDown — backing off 4 s'],
  ['debug', 'pg 3.{pg} active+clean · 1,204 objects'],
  ['info', 'bucket photos-frankfurt · 1,847 objects listed'],
];

/** A life-like line of a migration from Frankfurt to Stockholm. */
export function logLine(i: number, at = Date.now()): LogLine {
  const [level, text] = MESSAGES[(i * 7) % MESSAGES.length]!;

  return {
    id: i,
    time: at,
    level,
    source: SOURCES[(i * 3) % SOURCES.length],
    message: text
      .replace('{n}', String(400 + (i % 450)).padStart(5, '0'))
      .replace('{ms}', String(80 + ((i * 37) % 300)))
      .replace('{osd}', String((i * 5) % 24))
      .replace('{pg}', ((i * 13) % 256).toString(16)),
  };
}

/** `count` lines, one every 0.4 s up to `end`. */
export function logLines(count: number, from = 0, end = Date.now()): LogLine[] {
  return Array.from({ length: count }, (_, k) =>
    logLine(from + k, end - (count - k) * 400),
  );
}
