import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  size,
  type Placement,
} from '@floating-ui/dom';
import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

export interface FloatingOptions {
  /** Where the floating element goes; it flips to the other side when there is no room. */
  placement: () => Placement;
  /** Space between the anchor and the floating element, in px. */
  gap?: number;
  /** As wide as the anchor. */
  matchWidth?: () => boolean;
  /** At least as wide as the anchor, wider for long content. */
  minAnchorWidth?: () => boolean;
  /** The tallest it may get; it also never gets taller than the room left. */
  maxHeight?: () => number | undefined;
  /** An arrow inside the floating element, kept pointing at the anchor's middle. */
  arrow?: Ref<HTMLElement | null>;
}

// Room kept between the floating element and the window's edge.
const EDGE = 8;

/**
 * Keeps a floating element (a menu, a tooltip, a select's list) next to its
 * anchor: flipped when there is no room, shifted off the window's edge, and
 * followed through scroll and resize while `open` is true. The element is
 * positioned `fixed`, so it can live in a `Teleport` to the body and escape
 * every scroll container and `overflow: hidden` on the way.
 */
export function useFloatingPosition(
  anchor: Ref<HTMLElement | null>,
  floating: Ref<HTMLElement | null>,
  open: Ref<boolean>,
  options: FloatingOptions,
) {
  const placement = ref<Placement>(options.placement());
  const arrowOffset = ref<{ x?: number; y?: number }>({});
  let stop: (() => void) | undefined;

  async function update(): Promise<void> {
    const reference = anchor.value;
    const element = floating.value;

    if (!reference || !element) {
      return;
    }

    const result = await computePosition(reference, element, {
      strategy: 'fixed',
      placement: options.placement(),
      middleware: [
        offset(options.gap ?? 4),
        flip({ padding: EDGE }),
        shift({ padding: EDGE }),
        size({
          padding: EDGE,
          apply({ availableHeight, rects }) {
            const cap = options.maxHeight?.();

            element.style.maxHeight = `${Math.max(
              0,
              cap === undefined
                ? availableHeight
                : Math.min(cap, availableHeight),
            )}px`;

            if (options.matchWidth?.()) {
              element.style.width = `${rects.reference.width}px`;
            }

            if (options.minAnchorWidth?.()) {
              element.style.minWidth = `${rects.reference.width}px`;
            }
          },
        }),
        ...(options.arrow?.value
          ? [arrowMiddleware({ element: options.arrow.value, padding: EDGE })]
          : []),
      ],
    });

    placement.value = result.placement;
    arrowOffset.value = result.middlewareData.arrow ?? {};
    Object.assign(element.style, {
      left: `${result.x}px`,
      top: `${result.y}px`,
    });
  }

  function start(): void {
    stop?.();

    if (!anchor.value || !floating.value) {
      return;
    }

    // Observers jsdom and old browsers lack are left out rather than thrown on.
    stop = autoUpdate(anchor.value, floating.value, () => void update(), {
      elementResize: typeof ResizeObserver !== 'undefined',
      layoutShift: typeof IntersectionObserver !== 'undefined',
    });
  }

  watch(
    [open, floating],
    ([isOpen, element]) => {
      if (isOpen && element) {
        start();
      } else {
        stop?.();
        stop = undefined;
      }
    },
    { flush: 'post' },
  );

  onBeforeUnmount(() => stop?.());

  return { placement, arrowOffset, update };
}
