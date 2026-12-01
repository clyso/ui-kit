import {
  DEFAULT_DENSITY,
  DENSITIES,
  DENSITY_STORAGE_KEY,
  THEME_STORAGE_KEY,
  THEMES,
} from '../types/theme';

/**
 * A small script for the page's `<head>`, run before the app: it puts the
 * theme and the density on `<html>` as `CConfigProvider` will, so a page
 * with a dark system, or a stored choice, does not show the light theme
 * first. It reads the same stored choice the same way, and without one
 * follows the system: more contrast is `hc`, a dark scheme `dark`.
 *
 * ```ts
 * // vite.config.ts
 * import { themeScript } from '@clyso/ui-kit/theme-script';
 *
 * export default defineConfig({
 *   plugins: [
 *     vue(),
 *     {
 *       name: 'theme-script',
 *       transformIndexHtml: () => [
 *         { tag: 'script', children: themeScript(), injectTo: 'head-prepend' },
 *       ],
 *     },
 *   ],
 * });
 * ```
 */
export function themeScript(): string {
  const constants = JSON.stringify({
    themes: THEMES,
    densities: DENSITIES,
    themeKey: THEME_STORAGE_KEY,
    densityKey: DENSITY_STORAGE_KEY,
    density: DEFAULT_DENSITY,
  });

  // Kept as text: it runs before any module. A stored value is read as
  // LocalStorageHelper reads it: JSON, or plain text written before.
  return `(function () {
  var c = ${constants};
  function read(key) {
    try {
      var item = localStorage.getItem(key);
      if (item === null) return null;
      try {
        return JSON.parse(item);
      } catch (e) {
        return item;
      }
    } catch (e) {
      return null;
    }
  }
  function media(query) {
    return !!window.matchMedia && window.matchMedia(query).matches;
  }
  var theme = read(c.themeKey);
  if (c.themes.indexOf(theme) < 0) {
    theme = media('(prefers-contrast: more)')
      ? 'hc'
      : media('(prefers-color-scheme: dark)')
        ? 'dark'
        : 'light';
  }
  var density = read(c.densityKey);
  if (c.densities.indexOf(density) < 0) {
    density = c.density;
  }
  var root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.setAttribute('data-density', density);
  root.classList.add('surface-' + theme);
})();`;
}
