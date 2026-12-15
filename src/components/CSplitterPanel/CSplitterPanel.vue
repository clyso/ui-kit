<!--
  One panel of a `CSplitter`. The bar after it, unless it is the last,
  is drawn with it.
-->
<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    onMounted,
    ref,
    useAttrs,
    useId,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { SplitterSize } from '../../types/splitter';
  import { SPLITTER_KEY, type SplitterPanelEntry } from '../CSplitter/context';
  import SplitterBar from '../CSplitter/SplitterBar.vue';

  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The smallest size the panel can be dragged to: pixels (`160` or
     * `'160px'`) or a percentage of the splitter (`'20%'`).
     */
    min?: SplitterSize;

    /** The largest size the panel can be dragged to, in pixels or percent. */
    max?: SplitterSize;

    /**
     * Whether the user can change the panel's size. Set it to `false` to keep
     * the size fixed: the bars on both sides of the panel then do not move.
     */
    resizable?: boolean;

    /**
     * Lets the panel fold away completely and open again. It folds with the
     * arrow button on the bar beside it, with Enter on that bar, or when the
     * bar is dragged past half of the panel's `min`. While it is folded, its
     * `size` is 0.
     */
    collapsible?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    min: undefined,
    max: undefined,
    resizable: true,
    collapsible: false,
  });

  /**
   * The panel's size: pixels (`240` or `'240px'`) or a percentage of the
   * splitter (`'30%'`). Panels without a size share the room the others
   * leave. When the user drags a bar, the new size is written back in the
   * same unit. Bind it with `v-model:size` to keep the size, or set it once
   * as the size to start at. A double-click on a bar beside the panel puts
   * back the size it had when it was created.
   */
  const size = defineModel<SplitterSize>('size');

  defineSlots<{
    /** The panel's content. It scrolls inside the panel when it does not fit. */
    default?: () => unknown;
  }>();

  const attrs = useAttrs();
  const splitter = inject(SPLITTER_KEY, undefined);

  if (!splitter) {
    warn('CSplitterPanel: put it in a CSplitter.');
  }

  // Given without `v-model`, it is the size to start at: the panel keeps
  // the sizes it is dragged to.
  const own = ref(size.value);

  watch(size, (value) => (own.value = value));

  const element = ref<HTMLElement>();
  const ownId = useId();
  const id = computed(() =>
    typeof attrs.id === 'string' && attrs.id ? attrs.id : ownId,
  );

  const entry: SplitterPanelEntry = {
    element,
    id,
    size: () => own.value,
    setSize(value) {
      own.value = value;
      size.value = value;
    },
    min: () => props.min,
    max: () => props.max,
    resizable: () => props.resizable,
    collapsible: () => props.collapsible,
    initial: size.value,
  };

  splitter?.register(entry);
  onMounted(() => splitter?.sort());
  onBeforeUnmount(() => splitter?.unregister(entry));

  const index = computed(() => splitter?.indexOf(entry) ?? -1);
  const folded = computed(() => splitter?.isFolded(entry) ?? false);
</script>

<template>
  <div
    v-bind="$attrs"
    :id="id"
    ref="element"
    class="c-splitter-panel"
    :class="{ 'c-splitter-panel--folded': folded }"
    :style="splitter?.panelStyle(entry)"
  >
    <slot></slot>
  </div>
  <SplitterBar
    v-if="splitter && index >= 0 && index < splitter.count.value - 1"
    :index="index"
  />
</template>

<style scoped>
  /* Its content scrolls inside it; a splitter in it fills it. */
  .c-splitter-panel {
    position: relative;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    overflow: auto;
  }

  /* Folded: out of sight, out of the Tab order, not read out. */
  .c-splitter-panel--folded {
    visibility: hidden;
  }
</style>
