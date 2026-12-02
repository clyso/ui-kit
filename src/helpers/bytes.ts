const UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];

/**
 * A byte count as people read it, in binary units as Ceph and the design
 * system write them: `8.1 KiB`, `256 KiB`, `1.5 GiB`.
 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '';
  }

  let value = bytes;
  let unit = 0;
  let shown = Math.round(value);

  // Rounded before the unit is settled: 1048575 bytes is "1 MiB", not
  // "1024 KiB".
  for (;;) {
    shown =
      unit === 0 || value >= 100
        ? Math.round(value)
        : Math.round(value * 10) / 10;

    if (shown < 1024 || unit === UNITS.length - 1) {
      break;
    }

    value /= 1024;
    unit += 1;
  }

  return `${shown} ${UNITS[unit]}`;
}
