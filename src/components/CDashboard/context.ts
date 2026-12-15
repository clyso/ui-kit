import type { ComputedRef, InjectionKey } from 'vue';

/**
 * What a `CDashboard` gives the card in each of its blocks, so the card
 * shows the block's handle while the dashboard is edited: a grip to drag
 * and keys to move and resize it with.
 */
export interface DashboardBlockContext {
  /** The dashboard is being edited and lays blocks out in columns: the block can be moved. */
  editable: ComputedRef<boolean>;
  /** The id of the dashboard's hidden line that tells which keys move and resize a block. */
  hintId: string;
  /** The grip's name, read out: "Move Throughput". */
  handleLabel: (name: string | undefined) => string;
  /** The card gives the block its name (its title), for the grip and for what is read out after a move. */
  setName: (name: string | undefined) => void;
  /** A press on the grip: starts dragging the block. */
  onPointerDown: (event: PointerEvent) => void;
  /** A key on the grip: arrows move the block, Shift and arrows resize it. */
  onKeydown: (event: KeyboardEvent) => void;
}

/**
 * The block's context, for the card that is the block. That card gives
 * `null` to what is inside it, so a card in a card is not a handle too.
 */
export const DASHBOARD_BLOCK_KEY: InjectionKey<DashboardBlockContext | null> =
  Symbol('CDashboard block');
