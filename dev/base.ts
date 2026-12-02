// Where the playground lives: `/` in development, the build's base when
// deployed (`/ui-kit/` on GitHub Pages). No side effects: the guides and
// their tests read it too.
export const BASE = import.meta.env.BASE_URL;

/** The address of a route of the playground: `href('CButton')`. */
export function href(path: string): string {
  return `${BASE}${path.replace(/^\/+/, '')}`;
}
