import type { Key } from './key';

/**
 * One block of a `CDashboard`: which block it is, where it stands and how
 * big it is, in the grid's columns and rows. The layout that the app saves
 * is a list of these.
 */
export interface DashboardItem {
  /** Unique within the layout. The block's content comes from the slot `#item-<key>`. */
  key: Key;
  /** The first column the block takes, counted from 0 at the left. */
  x: number;
  /** The first row the block takes, counted from 0 at the top. A block with empty rows above it moves up. */
  y: number;
  /** The width, in columns. */
  w: number;
  /** The height, in rows. */
  h: number;
  /** The smallest width the block can be resized to, in columns. When not set, 1. */
  minW?: number;
  /** The largest width the block can be resized to, in columns. When not set, the whole width of the grid. */
  maxW?: number;
  /** The smallest height the block can be resized to, in rows. When not set, 1. */
  minH?: number;
  /** The largest height the block can be resized to, in rows. When not set, there is no limit. */
  maxH?: number;
  /**
   * Pins the block: it stays where `x` and `y` put it, even with empty rows
   * above it, and cannot be moved or resized. The other blocks go around
   * it and never trade places with it.
   */
  static?: boolean;
}
