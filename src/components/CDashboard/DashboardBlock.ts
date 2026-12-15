import { defineComponent, provide, type PropType } from 'vue';
import { DASHBOARD_BLOCK_KEY, type DashboardBlockContext } from './context';

/**
 * Gives the card in one block of a `CDashboard` what it needs to be that
 * block's handle. Draws nothing of its own.
 */
export default defineComponent({
  name: 'DashboardBlock',
  props: {
    context: {
      type: Object as PropType<DashboardBlockContext>,
      required: true,
    },
  },
  setup(props, { slots }) {
    // The context of a block lives as long as the block: the dashboard
    // keeps one per key.
    provide(DASHBOARD_BLOCK_KEY, props.context);

    return () => slots.default?.();
  },
});
