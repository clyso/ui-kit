/**
 * Which checked nodes a multiple `CTreeSelect` puts in its `v-model`, as
 * naive's `checkStrategy` and Ant's `showCheckedStrategy`:
 *
 * - `parent`: a folder whose contents are all checked stands for them, and
 *   what it holds is left out. `["photos/"]`, not every prefix inside.
 * - `child`: only what holds nothing: the leaves, and a folder whose
 *   contents are not loaded yet.
 * - `all`: every checked node, folders and what they hold.
 */
export type TreeCheckStrategy = 'parent' | 'child' | 'all';
