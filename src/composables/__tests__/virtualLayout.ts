import { flushPromises } from '@vue/test-utils';
import { nextTick } from 'vue';

// A layout for lists that draw only the rows in sight, in jsdom, which lays
// nothing out: an element carrying `data-index` is `heightOf(element)`
// tall, and a box `isBox` names is `viewHeight` tall and scrolls where told.

interface Layout {
  heightOf: (element: HTMLElement) => number;
  isBox: (element: Element) => boolean;
  viewHeight: number;
}

/** Puts the layout in place; the function returned takes it away. */
export function stubVirtualLayout(layout: Layout): () => void {
  const rect = Element.prototype.getBoundingClientRect;
  const client = Object.getOwnPropertyDescriptor(
    Element.prototype,
    'clientHeight',
  )!;

  Element.prototype.getBoundingClientRect = function (this: Element) {
    if (this instanceof HTMLElement && this.dataset.index !== undefined) {
      const height = layout.heightOf(this);

      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: height,
        width: 0,
        height,
        toJSON: () => ({}),
      } as DOMRect;
    }

    return rect.call(this);
  };

  Object.defineProperty(Element.prototype, 'clientHeight', {
    configurable: true,
    get(this: Element) {
      return layout.isBox(this)
        ? layout.viewHeight
        : (client.get!.call(this) as number);
    },
  });

  return () => {
    Element.prototype.getBoundingClientRect = rect;
    Object.defineProperty(Element.prototype, 'clientHeight', client);
  };
}

/** Scrolls a box to `top` and tells it so, as a reader's scroll does. */
export async function scrollBox(box: Element, top: number): Promise<void> {
  box.scrollTop = top;
  box.dispatchEvent(new Event('scroll'));
  await flushPromises();
  await nextTick();
}

/** The indexes of the rows drawn in `root`, in order. */
export function drawnIndexes(root: ParentNode): number[] {
  return [...root.querySelectorAll<HTMLElement>('[data-index]')].map((each) =>
    Number(each.dataset.index),
  );
}
