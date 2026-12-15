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
     * How many pairs stand in one row. When the list is narrow, it shows
     * fewer, so the same list fits both a drawer and a wide page. A pair
     * with its label on the left needs about 260 px; a pair with its label
     * on top needs about 170 px.
     */
    column?: number;

    /**
     * Where the labels stand. `left`: the labels form their own column, and
     * the values line up next to them. `top`: each label stands above its
     * value. A list narrower than 400 px always puts the labels on top.
     */
    labelPlacement?: 'left' | 'top';

    /** The space between the pairs: `sm` for a side panel, `md` by default, `lg` for a page with a lot of room. */
    size?: 'sm' | 'md' | 'lg';

    /** A heading above the list that names the section, such as "Details". */
    title?: string;

    /**
     * Shows that the values are loading. On the first load (the list has
     * not yet been shown without `loading`), the labels are shown and each
     * value is a skeleton placeholder. On a later refresh, the pairs stay
     * in place, dimmed and not clickable, under a spinner, so the list
     * keeps its height. As in `CLoading`, the spinner appears after 200 ms
     * and stays at least 300 ms. The title and `#extra` stay usable.
     */
    loading?: boolean;

    /**
     * What screen readers say for an empty value, which is shown as a dash.
     * When not set, the locale's text is used ("No value" in English).
     */
    noValueLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    column: 1,
    labelPlacement: 'left',
    size: 'md',
    title: undefined,
    loading: false,
    noValueLabel: undefined,
  });

  defineSlots<{
    /** The pairs: one `CDescriptionItem` for each fact. */
    default?: () => unknown;
    /** The heading, when it needs its own markup. Replaces `title`. */
    title?: () => unknown;
    /** Content at the end of the heading, such as an Edit button for the section. */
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
