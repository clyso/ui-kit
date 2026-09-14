import type { Component } from 'vue';

/** One rendered instance inside an example. */
export interface DemoItem {
  props?: Record<string, unknown>;
  /** Default-slot text. */
  children?: string;
  /** Named slots to fill with the placeholder icon. */
  slots?: string[];
  /** Caption under the instance, for state grids. */
  label?: string;
}

export interface DemoExample {
  title: string;
  description?: string;
  items: DemoItem[];
}

/**
 * What a component page needs beyond `api.json`: the examples, and the slot
 * content that no metadata can describe.
 */
export interface ComponentDemo {
  name: string;
  summary: string;
  component: Component;
  /** Default-slot text the playground starts with. */
  children?: string;
  examples: DemoExample[];
}
