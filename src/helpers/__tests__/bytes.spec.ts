import { describe, expect, it } from 'vitest';
import { formatBytes } from '../bytes';

describe('formatBytes', () => {
  it('reads bytes in binary units', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(8294)).toBe('8.1 KiB');
    expect(formatBytes(262144)).toBe('256 KiB');
    expect(formatBytes(1610612736)).toBe('1.5 GiB');
  });

  it('moves up a unit when the rounding reaches it', () => {
    expect(formatBytes(1048575)).toBe('1 MiB');
    expect(formatBytes(1073741823)).toBe('1 GiB');
  });

  it('gives nothing for a value that is not a size', () => {
    expect(formatBytes(-1)).toBe('');
    expect(formatBytes(Number.NaN)).toBe('');
  });
});
