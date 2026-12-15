/**
 * The size of a panel in a `CSplitter`, also used for its `min` and `max`.
 * Pixels are given as a number (`240`) or a string (`'240px'`); a share of
 * the splitter is given as a percentage (`'30%'`).
 */
export type SplitterSize = number | `${number}px` | `${number}%`;

/**
 * The direction a bar moved when a panel beside it folded or opened again.
 * `start` means towards the start of the splitter: the left in a
 * left-to-right page, the top in a vertical splitter. `end` means the other
 * way.
 */
export type SplitterCollapseType = 'start' | 'end';
