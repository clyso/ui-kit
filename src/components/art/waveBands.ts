// The design system's wave art is drawn as bands that meet edge to edge:
// each a gradient under a mask of its own shape. To let each wave drift on
// its own, a band is redrawn as everything under its curve less everything
// under the curve in front of it, both curves moving: the bands still meet,
// with no gap and no overlap, in the art's own colours.

export interface WaveBand {
  /** 1 for the band in the corner, counting back. */
  rank: number;
  /** The band's mask's id. */
  mask: string;
  /** Everything under the band's curve: its band and those in front. */
  shape: string;
  /** Everything under the curve in front, cut out of `shape`. */
  under?: string;
  /** The band's gradient (its id), the area it covers and its opacity. */
  fill: string;
  area: string;
  opacity: string;
}

export interface WaveDrawing {
  viewBox: string;
  /** The drawing's gradients, their ids made the holder's own. */
  defs: string;
  bands: WaveBand[];
}

const MASK =
  /<mask id="([^"]+)"[^>]*?\sx="(-?[\d.]+)"[^>]*>\s*<path d="([^"]+)"/g;
// A band's opacity is left out where it is opaque (the dark drawings).
const BAND =
  /<g mask="url\(#([^)]+)\)">\s*<path d="([^"]+)" fill="url\(#([^)]+)\)"(?: fill-opacity="([\d.]+)")?/g;

/**
 * Reads a drawing of the art and orders its bands from the corner back (the
 * band whose mask starts furthest right is in front). `suffix` makes its ids
 * unique: two banners, or a banner's two themes, never share a gradient.
 */
export function readWaveDrawing(markup: string, suffix: string): WaveDrawing {
  const masks = new Map<string, { x: number; d: string }>();

  for (const [, id, x, d] of markup.matchAll(MASK)) {
    masks.set(id, { x: Number(x), d });
  }

  const order = [...markup.matchAll(BAND)]
    .map(([, mask, area, fill, opacity = '1']) => ({
      mask,
      area,
      fill,
      opacity,
      ...(masks.get(mask) ?? { x: 0, d: '' }),
    }))
    .sort((a, b) => b.x - a.x);

  const defs = (/<defs>([\s\S]*)<\/defs>/.exec(markup)?.[1] ?? '')
    .replace(/<clipPath[\s\S]*?<\/clipPath>/g, '')
    .replace(/id="([^"]+)"/g, `id="$1-${suffix}"`);

  return {
    viewBox: /viewBox="([^"]+)"/.exec(markup)?.[1] ?? '0 0 0 0',
    defs,
    bands: order.map((band, index) => ({
      rank: index + 1,
      mask: `${band.mask}-${suffix}`,
      // One path of the abutting shapes, not several: their shared edges
      // cancel out, so no seam shows where they meet.
      shape: order
        .slice(0, index + 1)
        .map((part) => part.d)
        .join(' '),
      under:
        index > 0
          ? order
              .slice(0, index)
              .map((part) => part.d)
              .join(' ')
          : undefined,
      fill: `${band.fill}-${suffix}`,
      area: band.area,
      opacity: band.opacity,
    })),
  };
}
