<script setup lang="ts">
  import {
    computed,
    inject,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    useSlots,
    type InjectionKey,
    type VNode,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import type { SkeletonLength, SkeletonType } from '../../types/skeleton';

  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * `text`: lines of text. Each line takes the font size and line height
     * of where the skeleton stands, so put it where the text will be and N
     * lines are exactly as tall as N lines of that text: nothing moves when
     * the text arrives. `block`: bars of a set size, for list rows, values,
     * buttons, cards. `round`: an avatar.
     */
    type?: SkeletonType;

    /** How many lines, bars or circles: as many as will arrive. */
    repeat?: number;

    /**
     * Width, a number of pixels or any CSS length. One value for every line
     * or bar, or a list, one per line, for the ragged edge of a real
     * paragraph (`[ '100%', '92%', '60%' ]`). Fills its place by default;
     * `text` shortens its last line to 60 %. `round` ignores it: `height` is
     * its size.
     */
    width?: SkeletonLength | SkeletonLength[];

    /**
     * `block`: the height of each bar, the height of the row it stands for.
     * `round`: the diameter. `text` ignores it: the line height decides.
     */
    height?: SkeletonLength;

    /**
     * `block` and `round`: the space between bars, the same as between the
     * rows that will arrive. `text` ignores it: the line height decides.
     */
    gap?: SkeletonLength;

    /** `block`: the corner radius, such as a pill's for a tag. */
    radius?: SkeletonLength;

    /** Read out instead of the shapes, which screen readers skip. */
    ariaLabel?: string;

    /**
     * `span` stands in a line of text or inside a button, where a block
     * is not allowed: a count still loading beside a tab's label. The
     * skeleton is then as wide as its shapes, not its row.
     */
    tag?: 'div' | 'span';
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'block',
    repeat: 1,
    width: undefined,
    height: undefined,
    gap: undefined,
    radius: undefined,
    ariaLabel: 'Loading',
    tag: 'div',
  });

  defineSlots<{
    /**
     * A shape of your own, when the content is more than lines or bars: lay
     * out `CSkeleton`s inside as the content will be. Only the outer one is
     * read out.
     */
    default?: () => unknown;
  }>();

  // A wait shorter than this gets no skeleton: one that flashes for 200 ms
  // reads as a glitch. The space is held meanwhile, so nothing moves.
  const DELAY = 300;

  const NESTED: InjectionKey<true> = Symbol.for('clyso-skeleton-nested');
  const nested = inject(NESTED, false);

  provide(NESTED, true);

  const slots = useSlots();

  // An empty or whitespace-only slot is no shape of its own. Read on every
  // render, since slots are not reactive.

  const hasLayout = (): boolean => hasContent(slots.default?.() as VNode[]);

  const count = computed(() => {
    const repeat = Math.floor(Number(props.repeat));

    return Number.isFinite(repeat) && repeat >= 1 ? repeat : 1;
  });

  // `40` and `'40'` mean 40 px; an empty value means the default. A bare
  // number would otherwise be an invalid length and collapse the shape.
  function length(value: SkeletonLength | undefined): string | undefined {
    if (value === undefined || value === '') {
      return undefined;
    }

    const text = String(value).trim();

    return /^\d+(\.\d+)?$/.test(text) ? `${text}px` : text;
  }

  function widthOf(index: number): string | undefined {
    // A circle's size is its `height`; a width would make it an oval.
    if (props.type === 'round') {
      return undefined;
    }

    if (Array.isArray(props.width)) {
      return length(props.width[index] ?? props.width.at(-1));
    }

    const width = length(props.width);
    const isLast = index === count.value - 1 && count.value > 1;

    // A paragraph's last line is short, as real ones end.
    if (props.type === 'text' && isLast) {
      return width ? `calc(${width} * 0.6)` : '60%';
    }

    return width;
  }

  const rootStyle = computed(() => ({
    '--sk-h': length(props.height),
    '--sk-gap': length(props.gap),
    '--sk-r': length(props.radius),
  }));

  const shown = ref(nested);
  let timer: ReturnType<typeof setTimeout> | undefined;

  onMounted(() => {
    if (!shown.value) {
      timer = setTimeout(() => (shown.value = true), DELAY);
    }
  });

  onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <component
    :is="tag"
    class="c-skeleton"
    :class="[
      `c-skeleton--${type}`,
      { 'c-skeleton--hidden': !shown, 'c-skeleton--inline': tag === 'span' },
    ]"
    :style="rootStyle"
  >
    <slot v-if="hasLayout()"></slot>

    <template v-else>
      <!-- A text line holds a no-break space: its box is one line of the
           surrounding type, and the bar is drawn on it at letter height. -->
      <span
        v-for="(n, index) in count"
        :key="n"
        class="c-skeleton__shape"
        :style="{ width: widthOf(index) }"
        aria-hidden="true"
        >{{ type === 'text' ? ' ' : '' }}</span
      >
    </template>

    <span
      v-if="!nested"
      class="c-skeleton__sr c-visually-hidden"
      >{{ ariaLabel }}</span
    >
  </component>
</template>

<style scoped>
  .c-skeleton {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
  }

  /* In a line: as wide as its shapes, set on the text's middle. */
  .c-skeleton--inline {
    display: inline-flex;
    width: auto;
    vertical-align: middle;
  }

  /* A line of text in a line of text: on the baseline, as the words it
     stands for, so the line keeps its height. */
  .c-skeleton--inline.c-skeleton--text {
    vertical-align: baseline;
  }

  .c-skeleton--hidden > * {
    visibility: hidden;
  }

  .c-skeleton__shape {
    --_fill: var(--skeleton-bg);

    display: block;
    box-sizing: border-box;
    max-width: 100%;
    background-color: var(--_fill);
    background-image: linear-gradient(
      90deg,
      transparent 0%,
      var(--skeleton-sweep) 50%,
      transparent 100%
    );
    background-size: 200% 100%;
    border: var(--skeleton-border);
    border-radius: var(--sk-r, var(--skeleton-radius));
    animation: c-skeleton-sweep 2.4s ease-in-out infinite;
  }

  /* ── block: bars of a set size ── */

  .c-skeleton--block,
  .c-skeleton--round {
    gap: var(--sk-gap, var(--skeleton-gap));
  }

  .c-skeleton--block > .c-skeleton__shape {
    height: var(--sk-h, 1em);
  }

  .c-skeleton--round > .c-skeleton__shape {
    width: var(--sk-h, var(--skeleton-round-size));
    height: var(--sk-h, var(--skeleton-round-size));
    border-radius: 50%;
  }

  /* ── text: one line of the surrounding type per shape ──
     The line box is the type's own (a no-break space inside), so lines
     follow the line height with no gap of their own. The bar covers the
     letters' band, not the leading: shrunk to 60 % of the line around its
     middle, as MUI does. */

  .c-skeleton--text > .c-skeleton__shape {
    position: relative;
    color: transparent;
    background: none;
    border: none;
    border-radius: 0;
    animation: none;
    user-select: none;
  }

  .c-skeleton--text > .c-skeleton__shape::before {
    position: absolute;
    inset: 0;
    content: '';
    background-color: var(--skeleton-bg);
    background-image: linear-gradient(
      90deg,
      transparent 0%,
      var(--skeleton-sweep) 50%,
      transparent 100%
    );
    background-size: 200% 100%;
    border: var(--skeleton-border);
    border-radius: var(--skeleton-radius);
    transform: scaleY(0.6);
    transform-origin: 0 55%;
    animation: c-skeleton-sweep 2.4s ease-in-out infinite;
  }

  @keyframes c-skeleton-sweep {
    0% {
      background-position: -200% 0;
    }

    100% {
      background-position: 200% 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-skeleton__shape,
    .c-skeleton--text > .c-skeleton__shape::before {
      background-image: none;
      animation: none;
    }
  }
</style>
