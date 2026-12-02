import {
  computed,
  inject,
  provide,
  toValue,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue';

const LAYER: InjectionKey<Readonly<Ref<string>>> = Symbol('overlay-layer');
const BODY = computed(() => 'body');

/**
 * Where a floating part (a tooltip, a popover, a select's list) is
 * teleported: the body, or the element of the overlay it was opened from.
 * A modal dialog sits in the browser's top layer and makes the rest of the
 * page inert, so a list sent to the body would be drawn under it and could
 * not be clicked; a list sent into an open popover counts as inside it, so
 * picking from it does not close the popover.
 */
export function useOverlayTarget(): Readonly<Ref<string>> {
  return inject(LAYER, BODY);
}

/**
 * Makes the element with this id the target of the floating parts inside.
 * The id may change or go away (a config provider switched from its own
 * element to the page): with none, the parts go where they went before.
 */
export function provideOverlayLayer(
  id: MaybeRefOrGetter<string | undefined>,
): void {
  const outer = useOverlayTarget();

  provide(
    LAYER,
    computed(() => {
      const value = toValue(id);

      return value ? `#${value}` : outer.value;
    }),
  );
}
