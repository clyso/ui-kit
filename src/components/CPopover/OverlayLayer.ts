import { defineComponent } from 'vue';
import { provideOverlayLayer } from '../../composables/useOverlayLayer';

/**
 * Makes the element with `id` the overlay target for what is inside it
 * only. A popover's panel content is wrapped in it, so its trigger (a
 * tooltip round the button) keeps the outer target, which exists while the
 * panel does not.
 */
export default defineComponent({
  name: 'OverlayLayer',
  props: { id: { type: String, required: true } },
  setup(props, { slots }) {
    provideOverlayLayer(props.id);

    return () => slots.default?.();
  },
});
