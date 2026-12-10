<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    useSlots,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import CLoading from '../CLoading/CLoading.vue';
  import { useFirstLoad } from '../CLoading/useLoadingOverlay';
  import CText from '../CText/CText.vue';
  import { DESCRIPTION_LIST_KEY } from './context';

  // Native attributes (`HTMLAttributes`) go to its root `<section>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * How many pairs stand in a row. Fewer when the list is narrow, so
     * the same list fits a drawer and a wide page: a pair with its label
     * to the left needs about 260 px, one with its label on top 170 px.
     */
    column?: number;

    /**
     * `left`: each label in a column of its own, the values sharing one
     * left edge beside them. `top`: the label over its value. A list too
     * narrow for labels on the left (under 400 px) puts them on top.
     */
    labelPlacement?: 'left' | 'top';

    /** The space between pairs: `sm` in a side panel, `lg` on a page with room. */
    size?: 'sm' | 'md' | 'lg';

    /** A heading over the list: the section it is ("Details"). */
    title?: string;

    /**
     * The values are on their way. On a first load (the list not yet
     * shown without `loading` since it mounted), each value is a skeleton,
     * the labels shown. On a refresh, the pairs stay in place, dimmed and
     * out of reach under a spinner (as `CLoading`: after 200 ms, held at
     * least 300 ms), so the list keeps its height; the title and `#extra`
     * stay live.
     */
    loading?: boolean;

    /** What a screen reader says for a value left empty, shown as a dash. */
    noValueLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    column: 1,
    labelPlacement: 'left',
    size: 'md',
    title: undefined,
    loading: false,
    noValueLabel: 'No value',
  });

  defineSlots<{
    /** The pairs: `CDescriptionItem`s. */
    default?: () => unknown;
    /** The heading with markup of its own. */
    title?: () => unknown;
    /** At the heading's end: an action on the section ("Edit"). */
    extra?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'title' | 'extra') => hasContent(slots[name]?.());

  // The list's own width, not the window's: a drawer on a wide screen is
  // as narrow as a phone.
  const root = ref<HTMLElement | null>(null);
  const width = ref(Infinity);
  let observer: ResizeObserver | undefined;

  onMounted(() => {
    if (!root.value) {
      return;
    }

    // Measured at once, so a narrow list never first draws its full count.
    width.value = root.value.clientWidth || Infinity;

    if (typeof ResizeObserver === 'undefined') {
      return;
    }

    observer = new ResizeObserver(([entry]) => {
      width.value = entry?.contentRect.width ?? Infinity;
    });
    observer.observe(root.value);
  });

  onBeforeUnmount(() => observer?.disconnect());

  const STACK_BELOW = 400;
  const PAIR_WIDTH = { left: 260, top: 170 };

  const placement = computed(() =>
    props.labelPlacement === 'left' && width.value < STACK_BELOW
      ? 'top'
      : props.labelPlacement,
  );

  const columns = computed(() =>
    Math.max(
      1,
      Math.min(
        Math.floor(props.column),
        Math.floor(width.value / PAIR_WIDTH[props.labelPlacement]) || 1,
      ),
    ),
  );

  // Until the list has been shown, a skeleton stands in for each value; a
  // refresh keeps the values, under CLoading's veil.
  const firstLoad = useFirstLoad(() => props.loading);

  provide(DESCRIPTION_LIST_KEY, {
    columns,
    placement,
    firstLoad,
    noValueLabel: computed(() => props.noValueLabel),
  });
</script>

<template>
  <section
    ref="root"
    class="c-description-list"
    :class="[`c-description-list--${size}`]"
  >
    <div
      v-if="title || has('title') || has('extra')"
      class="c-description-list__head"
    >
      <h3
        v-if="title || has('title')"
        class="c-description-list__title"
      >
        <CText eyebrow
          ><slot name="title">{{ title }}</slot></CText
        >
      </h3>
      <div
        v-if="has('extra')"
        class="c-description-list__extra"
      >
        <slot name="extra"></slot>
      </div>
    </div>

    <CLoading
      :loading="loading && !firstLoad"
      :size="size === 'sm' ? 'sm' : 'md'"
    >
      <dl
        class="c-description-list__list"
        :class="`c-description-list__list--${placement}`"
        :style="{ '--_columns': columns }"
        :aria-busy="firstLoad || undefined"
      >
        <slot></slot>
      </dl>
    </CLoading>
  </section>
</template>

<style scoped>
  /* Facts about one thing. Layout only — no card, no border — so it drops
     into a drawer, a card or a page unchanged. */
  .c-description-list {
    --_gap-y: var(--desc-gap-y);
    --_gap-x: var(--space-6);

    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    font-family: var(--font-sans);
  }

  .c-description-list--sm {
    --_gap-y: var(--desc-gap-y-sm);
    --_gap-x: var(--space-4);
  }

  .c-description-list--lg {
    --_gap-y: var(--desc-gap-y-lg);
    --_gap-x: var(--desc-gap-x-lg);
  }

  .c-description-list__head {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: space-between;
    min-height: var(--desc-head-min-h);
  }

  /* A heading that reads as a CText eyebrow, in the theme's colour. */
  .c-description-list__title {
    --text-eyebrow-fg: var(--desc-title-fg);

    margin: 0;
    font-size: var(--text-eyebrow-size);
  }

  .c-description-list__extra {
    display: flex;
    flex: none;
    gap: var(--space-1);
    align-items: center;
  }

  .c-description-list__list {
    display: grid;
    gap: var(--_gap-y) var(--_gap-x);
    margin: 0;
    font-size: var(--d-text-base);
  }

  /* Labels in a column of their own, at most 45% of a pair: a long label
     wraps inside it and the values keep one left edge down the list. */
  .c-description-list__list--left {
    grid-template-columns: repeat(
      var(--_columns),
      fit-content(calc(45% / var(--_columns))) minmax(0, 1fr)
    );
  }

  /* Pairs across, label over value. Pairs in a row line up because each
     spans the same two rows. */
  .c-description-list__list--top {
    grid-template-columns: repeat(var(--_columns), minmax(0, 1fr));
    row-gap: calc(var(--_gap-y) + var(--space-2));
  }
</style>
