/**
 * Which checked nodes a `CTreeSelect` with `multiple` puts into its
 * `v-model`:
 *
 * - `parent`: a folder whose contents are all checked stands for them, and
 *   the nodes inside it are left out: `["photos/"]`, not every prefix inside.
 * - `child`: only the nodes without children, and folders whose contents
 *   are not loaded yet.
 * - `all`: every checked node, both the folders and the nodes inside them.
 */
export type TreeCheckStrategy = 'parent' | 'child' | 'all';
