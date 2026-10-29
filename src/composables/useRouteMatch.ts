import { getCurrentInstance } from 'vue';

function trimSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/**
 * Whether a link's target is the page the app is on, by path, as a reader
 * expects: `prefix` also matches every page below the target (`/clusters`
 * on `/clusters/7`), `exact` only the target itself. vue-router's own
 * `isActive` only follows nested route records, so `/clusters` would not
 * light on a sibling route `/clusters/:id`.
 *
 * Reads the current route through the router's global property, so the kit
 * needs no import of vue-router; with no router installed nothing matches.
 * Call during setup; the returned function is reactive inside a render.
 */
export function useRouteMatch(): (
  targetPath: string,
  match?: 'prefix' | 'exact',
) => boolean {
  const globals = getCurrentInstance()?.appContext.config.globalProperties;

  return (targetPath, match = 'prefix') => {
    const route = globals?.$route as { path: string } | undefined;

    if (!route) {
      return false;
    }

    const current = trimSlash(route.path);
    const target = trimSlash(targetPath);

    if (match === 'exact' || current === target) {
      return current === target;
    }

    return current.startsWith(target === '/' ? '/' : `${target}/`);
  };
}
