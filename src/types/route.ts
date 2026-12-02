/**
 * Where a link goes inside the app, as vue-router's `RouterLink` takes it:
 * a path (`'/clusters/7'`), or a route by its name with params and query
 * (`{ name: 'cluster', params: { id: 7 } }`). Rendered as a `RouterLink`, so
 * the app's router must be installed.
 */
export type RouteTo = string | Record<string, unknown>;
