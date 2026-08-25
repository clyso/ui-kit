/**
 * Theme and density are set as attributes on an ancestor (normally
 * `<html>`), not passed as props. Components read the resulting CSS
 * variables and know nothing about which theme is active.
 *
 * Both attribute names and values are part of the design-system contract —
 * see `src/tokens/colors_and_type.css` and `src/tokens/density.css`.
 */

export const THEMES = ['light', 'dark', 'hc'] as const;

export type Theme = (typeof THEMES)[number];

export const DENSITIES = ['compact', 'cozy', 'comfortable'] as const;

export type Density = (typeof DENSITIES)[number];

/** Status colour role. Drives `--<tone>`, `--<tone>-ink`, `--<tone>-tint`. */
export type Tone = 'info' | 'success' | 'warning' | 'error';

/** Content type of the surface. Set as `data-surface` on `<body>`. */
export type Surface = 'product' | 'prose';

export const DEFAULT_THEME: Theme = 'light';

export const DEFAULT_DENSITY: Density = 'cozy';

/**
 * localStorage keys. Deliberately the same keys the design-system previews
 * use (`preview/_theme.js`, `preview/_density.js`), so a developer flipping
 * the theme in a preview and in the app sees the same choice.
 */
export const THEME_STORAGE_KEY = 'clyso-lib-theme';

export const DENSITY_STORAGE_KEY = 'clyso-lib-density';
