import { getCurrentInstance, ref, type Ref } from 'vue';
import type { RouteTo } from '../types/route';

function trimSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/**
 * Whether a link's target is the page the app is on, by path, as a reader
 * expects: `prefix` also matches every page below the target (`/clusters`
 * on `/clusters/7`), `exact` only the target itself. vue-router's own
 * `isActive` only follows nested route records, so `/clusters` would not
 * light on a sibling route `/clusters/:id`. A target given as a route
 * (`{ name: 'cluster', params: { id: 7 } }`) is resolved to its path first.
 * Nothing matches before the router's first successful navigation
 * (`useRouteReady`).
 *
 * Reads the current route through the router's global property, so the kit
 * needs no import of vue-router; with no router installed nothing matches.
 * Call during setup; the returned function is reactive inside a render.
 */
export function useRouteMatch(): (
  target: RouteTo,
  match?: 'prefix' | 'exact',
) => boolean {
  const globals = getCurrentInstance()?.appContext.config.globalProperties;
  const ready = useRouteReady();

  // A route the router does not know matches nothing; its RouterLink is
  // what reports it.
  function pathOf(to: RouteTo): string | undefined {
    if (typeof to === 'string') {
      return to;
    }

    const router = globals?.$router as
      { resolve: (to: RouteTo) => { path: string } } | undefined;

    try {
      return router?.resolve(to).path;
    } catch {
      return undefined;
    }
  }

  return (to, match = 'prefix') => {
    const route = globals?.$route as { path: string } | undefined;

    if (!route || !ready.value) {
      return false;
    }

    const targetPath = pathOf(to);

    if (targetPath === undefined) {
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

/**
 * Whether the router has made its first successful navigation; `true` at
 * once with no router. Until then the route is `/`, whatever the address:
 * an app mounted without waiting for `router.isReady()` is on `/` for its
 * first render. Call during setup.
 */
export function useRouteReady(): Ref<boolean> {
  const globals = getCurrentInstance()?.appContext.config.globalProperties;
  const router = globals?.$router as
    { isReady: () => Promise<void> } | undefined;
  // Before the first navigation the route is vue-router's START_LOCATION,
  // which matches no record: a route that matches one is real at once, any
  // other is known once `isReady()` resolves.
  const route = globals?.$route as { matched?: unknown[] } | undefined;
  const ready = ref(!router || (route?.matched?.length ?? 0) > 0);

  // A first navigation that fails leaves the route unknown: the router is
  // ready with the first one that succeeds.
  function wait(): void {
    void router?.isReady().then(() => {
      ready.value = true;
    }, wait);
  }

  if (!ready.value) {
    wait();
  }

  return ready;
}
