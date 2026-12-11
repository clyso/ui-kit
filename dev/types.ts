import type { Component, VNodeChild } from 'vue';

/** One rendered instance inside an example. */
export interface DemoItem {
  props?: Record<string, unknown>;
  /** Default-slot text. */
  children?: string;
  /** Named slots to fill with the placeholder icon. */
  slots?: string[];
  /** Named slots to fill with text: `{ prefix: 'https://' }`. */
  slotText?: Record<string, string>;
  /** Named slots to fill with markup: what to draw, and how the code reads. */
  slotContent?: Record<string, { render: () => VNodeChild; code: string }>;
  /** Props of the demo's `control`, over its own, for this instance. */
  controlProps?: Record<string, unknown>;
  /** The instance takes a row of its own, the card's full width. */
  block?: boolean;
  /** Caption under the instance, for state grids. */
  label?: string;
  /** Surroundings the instance is shown in: text after it, inline style on the row. */
  context?: { text?: string; style?: string };
}

export interface DemoExample {
  title: string;
  description?: string;
  /** Items of different heights line up at the top, not the bottom. */
  alignTop?: boolean;
  items: DemoItem[];
  /**
   * A small app of its own in place of the items, for behaviour that only
   * shows over time: a field's message changing as it is validated. Its
   * code is its own source (`import source from './X.vue?raw'`), so what
   * the code shows is what runs.
   */
  live?: { component: Component; source: string };
}

/**
 * A component that lays out the whole window is shown in an iframe, so its
 * breakpoint and its sticky parts see a real viewport. `query` is added to
 * the preview's URL; the preview reads it.
 */
export interface DemoFrame {
  title: string;
  description?: string;
  /** Frame width in px; omitted, it fills the card. */
  width?: number;
  height: number;
  query?: string;
  /**
   * The source of the example the frame shows, as its code
   * (`import source from './X.vue?raw'`).
   */
  code?: string;
}

/**
 * What a component page needs beyond `api.json`: the examples, and the slot
 * content that no metadata can describe.
 */
export interface ComponentDemo {
  name: string;
  summary: string;
  component: Component;
  /**
   * Default-slot text the playground starts with. Left out, the playground
   * offers no text field: the slot is not for text (a skeleton's layout).
   */
  children?: string;
  /** Props the playground starts with, over the component's defaults. */
  playgroundProps?: Record<string, unknown>;
  /**
   * Inline style of the box the playground's component sits in: a width
   * for one that fills its container, so a long value wraps as in a form.
   */
  playgroundStyle?: string;
  /**
   * Props the playground's code writes as a name rather than their value,
   * for data too long to read there: `{ rows: 'buckets' }`.
   */
  playgroundNames?: Record<string, string>;
  /**
   * The playground code's `<script setup>` body that defines those names,
   * where the scene holds them and the reader needs to see them: a form's
   * `model` and `rules`.
   */
  playgroundScript?: string;
  /**
   * Listeners the playground's code writes on the component, defined in
   * `playgroundScript`: `{ submit: 'save' }`.
   */
  playgroundEvents?: Record<string, string>;
  /** Markup the playground's code shows after the component. */
  playgroundAfter?: string;
  /** The element the playground's code shows the component inside. */
  playgroundWrap?: string;
  /**
   * Two-way props the playground follows from the start and its code
   * always binds, even at their default: `show` of a palette opened from a
   * button, a tree's `checkedKeys` once a box is ticked.
   */
  playgroundModels?: string[];
  /**
   * Keeps `modelValue` the shape the other props ask for, as the playground
   * changes them: a slider's number becomes `[from, to]` when `range` is
   * switched on. Returns the value to put in, or `undefined` when it fits.
   */
  playgroundModelShape?: (props: Record<string, unknown>) => unknown;
  /**
   * Props a switched-on prop needs beside it, put in as the playground
   * changes them: a table's `maxHeight` once `virtualScroll` is on. Returns
   * the props to put in, or `undefined` when they are there.
   */
  playgroundPropsShape?: (
    props: Record<string, unknown>,
  ) => Record<string, unknown> | undefined;
  /** Text props typed in a textarea while they are still empty (YAML). */
  playgroundMultiline?: string[];
  /**
   * The control a wrapper is shown around, in its default slot: the input
   * inside a field.
   */
  control?: {
    name: string;
    component: Component;
    props?: Record<string, unknown>;
  };
  /**
   * Draws the playground's component inside a setting that shows what it
   * does, such as a frame with a line below a block that opens. It gets the
   * playground's props and its default-slot text as `text`.
   */
  scene?: Component;
  /**
   * How the default slot reads in the playground's code when a scene fills
   * it: the radios inside a radio group.
   */
  slotCode?: string;
  /** False for a component that only makes sense as a whole screen. */
  playground?: boolean;
  /**
   * Parts used only inside this one (`CAccordionItem` in `CAccordion`):
   * their API is listed on this page, and they get no page of their own.
   */
  parts?: string[];
  /** Whole-screen previews, each loaded in a frame of its own width. */
  frames?: DemoFrame[];
  /** A select for a prop whose type is not a union of literals. */
  propOptions?: Record<string, readonly string[]>;
  examples: DemoExample[];
}
