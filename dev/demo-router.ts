import { createMemoryHistory, createRouter, type Router } from 'vue-router';

const Empty = { render: () => null };

/**
 * The router the examples link with. Named routes, so an example can show
 * `to: { name: 'cluster', params: { id: 7 } }` as an app would write it.
 * In memory: following a link changes the examples' current route and
 * nothing else, so the playground's own address stays where it is.
 */
export function createDemoRouter(start = '/'): Router {
  const history = createMemoryHistory();

  // Into the history, not through `push`: the router navigates to the
  // history's location when installed, which would override an earlier push.
  history.replace(start);

  return createRouter({
    history,
    routes: [
      { path: '/', name: 'fleet', component: Empty },
      { path: '/clusters', name: 'clusters', component: Empty },
      { path: '/clusters/:id', name: 'cluster', component: Empty },
      {
        path: '/clusters/:id/overview',
        name: 'cluster-overview',
        component: Empty,
      },
      { path: '/s3/users', name: 's3-users', component: Empty },
      { path: '/s3/users/:id', name: 's3-user', component: Empty },
      { path: '/:path(.*)*', name: 'other', component: Empty },
    ],
  });
}
