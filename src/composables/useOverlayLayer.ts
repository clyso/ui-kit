import { inject, provide, type InjectionKey } from 'vue';

const LAYER: InjectionKey<string> = Symbol('overlay-layer');

/**
 * Where a floating part (a tooltip, a popover, a select's list) is
 * teleported: the body, or the element of the overlay it was opened from.
 * A modal dialog sits in the browser's top layer and makes the rest of the
 * page inert, so a list sent to the body would be drawn under it and could
 * not be clicked; a list sent into an open popover counts as inside it, so
 * picking from it does not close the popover.
 */
export function useOverlayTarget(): string {
  return inject(LAYER, 'body');
}

/** Makes the element with this id the target of the floating parts inside. */
export function provideOverlayLayer(id: string): void {
  provide(LAYER, `#${id}`);
}
