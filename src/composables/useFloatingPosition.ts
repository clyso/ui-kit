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
import { FLOATING } from '../helpers/overlay';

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
  /**
   * Hidden while its anchor is out of sight, not left pinned to the edge or
   * pointing at nothing: scrolled out of view, or covered where it stays
   * (under a table's sticky column or header).
   */
  hideDetached?: boolean;
  /**
   * Called when the anchor goes out of sight, whatever has the focus: a
   * menu, which holds the focus, closes instead of staying pinned.
   */
  onDetached?: () => void;
  /** As wide as the anchor. */
  matchWidth?: () => boolean;
  /** At least as wide as the anchor, wider for long content. */
  minAnchorWidth?: () => boolean;
  /** The tallest it may get; it also never gets taller than the room left. */
  maxHeight?: () => number | undefined;
  /** An arrow inside the floating element, kept pointing at the anchor's middle. */
  arrow?: Ref<HTMLElement | null>;
}

/**
 * Room kept between the floating element and the window's edge: the
 * `--dropdown-edge` token, which the panels' CSS also takes off their widest
 * size, read from the element as it opens. No token, no room.
 */
function edgeOf(element: HTMLElement): number {
  const edge = parseFloat(
    getComputedStyle(element).getPropertyValue('--dropdown-edge'),
  );

  return Number.isFinite(edge) ? edge : 0;
}

// The arrow keeps this far from the floating element's corners.
const ARROW_PADDING = 8;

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
function alongPadding(
  placement: Placement,
  edge: number,
): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  const side = placement.split('-')[0];

  return side === 'top' || side === 'bottom'
    ? { top: edge, bottom: edge, left: 0, right: 0 }
    : { top: 0, bottom: 0, left: edge, right: edge };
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
// The anchor's middle is out of sight where the anchor stays: under a sticky
// column or header it scrolled beneath, or clipped by its scrolling box.
// Its own parts and a floating part over it for a moment do not count.
function covered(anchor: Element, floating: HTMLElement): boolean {
  const box = anchor.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;

  if (
    typeof document.elementFromPoint !== 'function' ||
    x < 0 ||
    y < 0 ||
    x > window.innerWidth ||
    y > window.innerHeight
  ) {
    return false;
  }

  const hit = document.elementFromPoint(x, y);

  if (hit === null || anchor.contains(hit) || floating.contains(hit)) {
    return false;
  }

  // The point lands on a box around the anchor: either the anchor lets the
  // pointer through, or a scrolling box between them clips the anchor there
  // (a row scrolled half out of a table).
  if (hit.contains(anchor)) {
    for (
      let parent = anchor.parentElement;
      parent && parent !== hit;
      parent = parent.parentElement
    ) {
      const style = getComputedStyle(parent);

      if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
        const clip = parent.getBoundingClientRect();

        if (
          x < clip.left ||
          x > clip.right ||
          y < clip.top ||
          y > clip.bottom
        ) {
          return true;
        }
      }
    }

    return false;
  }

  return hit.closest(FLOATING) === null;
}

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
  // Read once per opening: a theme or density changed while closed counts.
  let edge: number | undefined;

  async function update(): Promise<void> {
    const reference = anchor.value;
    const element = floating.value;

    if (!reference || !element) {
      return;
    }

    const room = (edge ??= edgeOf(element));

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
                padding: alongPadding(options.placement(), room),
                ...(options.realign?.()
                  ? { fallbackPlacements: fallbacks(options.placement()) }
                  : {}),
              }),
            ]),
        shift({ padding: room }),
        size({
          padding: room,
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
          ? [
              arrowMiddleware({
                element: options.arrow.value,
                padding: ARROW_PADDING,
              }),
            ]
          : []),
        ...(options.hideDetached
          ? [hide({ strategy: 'referenceHidden' })]
          : []),
      ],
    });

    // Hidden with its anchor out of view or covered, unless the focus is
    // inside: a hidden element drops the focus, and the keyboard would be
    // stranded.
    if (options.hideDetached) {
      const away =
        !!result.middlewareData.hide?.referenceHidden ||
        covered(reference, element);

      // An anchor with no box at all (not laid out) has not gone anywhere.
      const box = reference.getBoundingClientRect();

      if (away && options.onDetached && (box.width > 0 || box.height > 0)) {
        options.onDetached();

        return;
      }

      const detached = away && !element.contains(document.activeElement);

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
    edge = undefined;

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
