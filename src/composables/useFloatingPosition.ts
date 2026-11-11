import {
  arrow as arrowMiddleware,
  hide,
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
  gap?: number | (() => number);
  /** Turn to the other side when there is no room. On by default. */
  flip?: () => boolean;
  /**
   * Also change the alignment along the side when it does not fit: a
   * `top` panel at the window's right edge becomes `top-end`, lined up
   * with its trigger instead of pushed against the edge. Tried before the
   * other side; shifting stays the last resort.
   */
  realign?: () => boolean;
  /** Hidden while its anchor is scrolled out of view, not left pinned to the edge. */
  hideDetached?: boolean;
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

const OPPOSITE = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
} as const;

type Side = keyof typeof OPPOSITE;

/**
 * The places to try when the asked one does not fit, best first: the same
 * side with the other alignments (the asked one's own first), then the
 * opposite side in the same order.
 */
/** The edge margin flip checks: full across the side, none along it. */
function alongPadding(placement: Placement): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  const side = placement.split('-')[0];

  return side === 'top' || side === 'bottom'
    ? { top: EDGE, bottom: EDGE, left: 0, right: 0 }
    : { top: 0, bottom: 0, left: EDGE, right: EDGE };
}

export function fallbacks(placement: Placement): Placement[] {
  const [side, align] = placement.split('-') as [Side, string | undefined];
  const aligns =
    align === 'start'
      ? ['-start', '-end', '']
      : align === 'end'
        ? ['-end', '-start', '']
        : ['', '-end', '-start'];
  // Then across: a side panel on a phone has no room left or right, and
  // goes over or under its trigger instead.
  const across: Side[] =
    side === 'left' || side === 'right' ? ['bottom', 'top'] : ['right', 'left'];
  const order = [side, OPPOSITE[side], ...across].flatMap((one) =>
    aligns.map((a) => `${one}${a}` as Placement),
  );

  return order.filter((one) => one !== placement);
}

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
  let widthSet = false;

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
        offset(
          typeof options.gap === 'function'
            ? options.gap()
            : (options.gap ?? 4),
        ),
        ...(options.flip?.() === false
          ? []
          : [
              flip({
                // Along the side the window's edge counts with no margin: a
                // trigger 4 px from the edge keeps its side and lines up
                // with it, and shift takes the last few pixels.
                padding: alongPadding(options.placement()),
                ...(options.realign?.()
                  ? { fallbackPlacements: fallbacks(options.placement()) }
                  : {}),
              }),
            ]),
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
              widthSet = true;
            } else if (widthSet) {
              // Matched before, not now: the width is the element's own again.
              element.style.width = '';
              widthSet = false;
            }

            if (options.minAnchorWidth?.()) {
              element.style.minWidth = `${rects.reference.width}px`;
            }
          },
        }),
        ...(options.arrow?.value
          ? [arrowMiddleware({ element: options.arrow.value, padding: EDGE })]
          : []),
        ...(options.hideDetached
          ? [hide({ strategy: 'referenceHidden' })]
          : []),
      ],
    });

    // Hidden with its anchor out of view, unless the focus is inside: a
    // hidden element drops the focus, and the keyboard would be stranded.
    if (options.hideDetached) {
      const detached =
        !!result.middlewareData.hide?.referenceHidden &&
        !element.contains(document.activeElement);

      element.style.visibility = detached ? 'hidden' : '';
    }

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

  // A placement, gap or width changed while open: placed again at once,
  // not at the next scroll.
  watch(
    () => [
      options.placement(),
      typeof options.gap === 'function' ? options.gap() : options.gap,
      options.flip?.(),
      options.realign?.(),
      options.matchWidth?.(),
    ],
    () => {
      if (open.value) {
        void update();
      }
    },
  );

  onBeforeUnmount(() => stop?.());

  return { placement, arrowOffset, update };
}
