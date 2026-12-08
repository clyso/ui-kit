import { defineComponent } from 'vue';
import { resetButtonColor } from '../../composables/useButtonColor';
import { resetFormState } from '../../composables/useFormState';
import { provideOverlayLayer } from '../../composables/useOverlayLayer';

/**
 * Makes the element with `id` the overlay target for what is inside it
 * only. A popover's panel content is wrapped in it, so its trigger (a
 * tooltip round the button) keeps the outer target, which exists while the
 * panel does not. The panel is not part of a form it was written in
 * either: the form's disabled and read-only states stop here, and so does
 * the colour an alert's actions give their buttons.
 */
export default defineComponent({
  name: 'OverlayLayer',
  props: { id: { type: String, required: true } },
  setup(props, { slots }) {
    provideOverlayLayer(() => props.id);
    resetFormState();
    resetButtonColor();

    return () => slots.default?.();
  },
});
