import type { ComputedRef, CSSProperties, InjectionKey, Ref } from 'vue';
import type { SplitterCollapseType, SplitterSize } from '../../types/splitter';
import type { StackDirection } from '../../types/stack';

/** A panel as its splitter sees it. */
export interface SplitterPanelEntry {
  /** Its element, once mounted: the order of the panels is the page's. */
  element: Ref<HTMLElement | undefined>;
  /** Its element's `id`: what the bar after it controls. */
  id: ComputedRef<string>;
  size: () => SplitterSize | undefined;
  setSize: (size: SplitterSize) => void;
  min: () => SplitterSize | undefined;
  max: () => SplitterSize | undefined;
  resizable: () => boolean;
  collapsible: () => boolean;
  /** Its size in pixels before it folded: what it opens again at. */
  restore?: number;
  /** The size it was given when it was created: what a double-click on a bar beside it goes back to. */
  initial: SplitterSize | undefined;
}

/** What a bar between two panels shows and reads out. */
export interface SplitterBarState {
  /** Dragged and moved with the arrow keys: both panels beside it are `resizable`. */
  draggable: boolean;
  /** Takes the focus: it moves, or a panel beside it folds. */
  focusable: boolean;
  /** The panel before it, in percent of the splitter, and how far it goes. */
  now?: number;
  min?: number;
  max?: number;
  /** The `id` of the panel before it. */
  controls: string;
  /** What its buttons do, towards either end. */
  start?: 'fold' | 'open';
  end?: 'fold' | 'open';
  /** A panel beside it is folded. */
  folded: boolean;
  /** It is at an end of the splitter, every panel on that side folded. */
  edge?: 'start' | 'end';
}

export interface SplitterContext {
  direction: ComputedRef<StackDirection>;
  words: ComputedRef<{ resize: string; collapse: string; expand: string }>;
  /** The bar being dragged. */
  resizing: Ref<number | undefined>;
  register: (panel: SplitterPanelEntry) => void;
  unregister: (panel: SplitterPanelEntry) => void;
  /** Re-reads the order of the panels from the page. */
  sort: () => void;
  indexOf: (panel: SplitterPanelEntry) => number;
  count: ComputedRef<number>;
  panelStyle: (panel: SplitterPanelEntry) => CSSProperties;
  isFolded: (panel: SplitterPanelEntry) => boolean;
  bar: (index: number) => SplitterBarState;
  /** A bar is pressed to drag it. */
  onBarDragStart: (index: number) => void;
  /** A held bar moved `delta` pixels from where it was pressed, right or down positive. */
  onBarDrag: (index: number, delta: number) => void;
  onBarDragEnd: () => void;
  /** A key moves a bar `delta` pixels, right or down positive; `-Infinity` and `Infinity` for Home and End. */
  onBarStep: (index: number, delta: number) => void;
  /** Enter on a bar: a panel beside it folds, or opens again. */
  onBarKeydown: (index: number, event: KeyboardEvent) => void;
  /** A double-click on a bar: the panels beside it go back to their starting sizes. */
  onBarDblclick: (index: number) => void;
  fold: (index: number, towards: SplitterCollapseType) => void;
}

export const SPLITTER_KEY: InjectionKey<SplitterContext> = Symbol('CSplitter');
