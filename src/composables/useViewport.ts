import {
  computed,
  getCurrentScope,
  onScopeDispose,
  readonly,
  ref,
  shallowReactive,
  type ComputedRef,
  type DeepReadonly,
  type Ref,
} from 'vue';

/**
 * Below this width the app is laid out for a phone. The design system's own
 * pages switch at 768 (`max-width: 767px`). `CLayout`'s `breakpoint` prop
 * moves it for the whole app.
 */
export const DEFAULT_MOBILE_BREAKPOINT = 768;

const width = ref(typeof window === 'undefined' ? 0 : window.innerWidth);
const pageBreakpoint = ref(DEFAULT_MOBILE_BREAKPOINT);
// One per mounted CLayout, the latest last: an outgoing page's layout
// unmounts after the incoming one has mounted, and must not undo it.
const layoutBreakpoints = shallowReactive<ComputedRef<number>[]>([]);
const breakpoint = computed(
  () => layoutBreakpoints.at(-1)?.value ?? pageBreakpoint.value,
);

let listeners = 0;
let frame = 0;

function measure(): void {
  frame = 0;
  width.value = window.innerWidth;
}

function onResize(): void {
  if (frame === 0) {
    frame = window.requestAnimationFrame(measure);
  }
}

function listen(): void {
  if (typeof window === 'undefined') {
    return;
  }

  if (listeners === 0) {
    width.value = window.innerWidth;
    window.addEventListener('resize', onResize, { passive: true });
  }

  listeners += 1;

  if (getCurrentScope()) {
    onScopeDispose(() => {
      listeners -= 1;

      if (listeners === 0) {
        window.removeEventListener('resize', onResize);
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    });
  }
}

/**
 * Moves the phone breakpoint for every `useViewport` in the app. A mounted
 * `CLayout`'s `breakpoint` takes precedence.
 */
export function setMobileBreakpoint(value: number): void {
  pageBreakpoint.value = value;
}

/** For CLayout: its `breakpoint` applies app-wide until it unmounts. */
export function claimMobileBreakpoint(value: ComputedRef<number>): () => void {
  layoutBreakpoints.push(value);

  return () => {
    const index = layoutBreakpoints.indexOf(value);

    if (index !== -1) {
      layoutBreakpoints.splice(index, 1);
    }
  };
}

/** What `useViewport()` gives: the window's width and the phone layout. */
export interface Viewport {
  /** The window's width in CSS px, updated at most once a frame. */
  width: DeepReadonly<Ref<number>>;
  /** The window is narrower than the phone breakpoint. */
  isMobile: ComputedRef<boolean>;
}

/**
 * The window's width and whether the app is in its phone layout. One shared
 * listener however many components ask. Replaces kit v1's injected `navMeta`
 * (`isMobile`, `viewportWidth`), and works outside a layout too.
 */
export function useViewport(): Viewport {
  listen();

  return {
    width: readonly(width),
    isMobile: computed(() => width.value > 0 && width.value < breakpoint.value),
  };
}
