<script setup lang="ts">
  import { useSlots, type VNode } from 'vue';
  import { hasContent } from '../../helpers/slots';

  interface Props {
    /**
     * `strip`, the console's card: a 44 px strip on top with the name in
     * small capitals, a fact beside it and tools at its end, so a page of
     * a dozen cards has no shouting heads and neighbours line up.
     * `plain`, for docs and marketing: padded, the title in the display
     * font, a tag or a button at its end.
     */
    variant?: 'strip' | 'plain';

    /** The card's name: what it holds ("Recent", "Inventory") or the thing it is. */
    title?: string;

    /** A quiet fact beside the title, in normal letters: a count, "last 24 h". */
    meta?: string;

    /** One or two lines saying what the card is about. The payload goes in the content. */
    description?: string;

    /** The content runs to the card's edges, with no padding: a table. */
    flush?: boolean;
  }

  withDefaults(defineProps<Props>(), {
    variant: 'strip',
    title: undefined,
    meta: undefined,
    description: undefined,
    flush: false,
  });

  defineSlots<{
    /** The payload: a table, a list, a chart, a row of facts. */
    default?: () => unknown;
    /** The title with markup of its own, in place of `title`: an `<h2>` where the card is a section of the page. */
    title?: () => unknown;
    /** At the end of the head: buttons in a strip, one tag or button in a plain card. */
    extra?: () => unknown;
    /** The description with markup of its own: a name in code, a link. */
    description?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'default' | 'title' | 'extra' | 'description') =>
    hasContent(slots[name]?.() as VNode[] | undefined);
</script>

<template>
  <div
    class="c-card"
    :class="`c-card--${variant}`"
  >
    <div
      v-if="title || meta || has('title') || has('extra')"
      class="c-card__head"
    >
      <div
        v-if="title || has('title')"
        class="c-card__title"
      >
        <slot name="title">{{ title }}</slot>
      </div>

      <span
        v-if="meta"
        class="c-card__meta"
        >{{ meta }}</span
      >

      <div
        v-if="has('extra')"
        class="c-card__extra"
      >
        <slot name="extra"></slot>
      </div>
    </div>

    <div
      v-if="description || has('description')"
      class="c-card__description"
    >
      <slot name="description">{{ description }}</slot>
    </div>

    <div
      v-if="has('default')"
      class="c-card__content"
      :class="{ 'c-card__content--flush': flush }"
    >
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
  .c-card {
    box-sizing: border-box;
    min-width: 0;
    font-family: var(--font-sans);
    color: var(--card-fg);
    background: var(--card-surface);
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }

  .c-card__head {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    min-width: 0;
  }

  .c-card__extra {
    display: flex;
    flex: none;
    gap: var(--space-1);
    align-items: center;
    margin-left: auto;
  }

  .c-card__meta {
    min-width: 0;
    overflow: hidden;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--card-meta-fg);
  }

  /* A heading in `#title` (an `<h2>` where the card is a section) reads as
     the title, not as the page's or the browser's heading. */
  .c-card__title > :slotted(:is(h1, h2, h3, h4, h5, h6)) {
    margin: 0;
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
  }

  .c-card__description {
    margin: 0;
    font-size: var(--fs-sm);
    line-height: var(--lh-base);
    text-wrap: pretty;
    color: var(--card-text-fg);
  }

  /* ── Strip: the console's card ──
     Child combinators throughout: a card may hold another card. */

  .c-card--strip {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .c-card--strip > .c-card__head {
    box-sizing: border-box;
    min-height: var(--card-head-h);
    padding: 0 var(--card-px);
    border-bottom: var(--card-frame);
  }

  /* A long name gives way to the tools at the end, never the other way. */
  .c-card--strip > .c-card__head > .c-card__title {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 10px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--card-strip-title-fg);
  }

  .c-card--strip > .c-card__description {
    padding: 14px var(--card-px) 0;
  }

  .c-card--strip > .c-card__content {
    min-width: 0;
    padding: var(--card-px);
  }

  .c-card--strip > .c-card__content--flush {
    padding: 0;
  }

  /* ── Plain: docs and marketing ── */

  .c-card--plain {
    padding: var(--card-pad);
  }

  .c-card--plain > .c-card__head {
    flex-wrap: wrap;
    row-gap: var(--space-2);
    align-items: baseline;
  }

  .c-card--plain > .c-card__head > .c-card__title {
    min-width: 0;
    font-family: var(--font-display);
    font-size: var(--fs-base);
    font-weight: 600;
    letter-spacing: var(--tracking-tight);
  }

  .c-card--plain > .c-card__head + .c-card__description {
    margin-top: var(--space-3);
  }

  .c-card--plain > .c-card__content {
    min-width: 0;
  }

  .c-card--plain > * + .c-card__content {
    margin-top: var(--space-4);
  }

  .c-card--plain > .c-card__content--flush {
    margin-right: calc(-1 * var(--card-pad));
    margin-bottom: calc(-1 * var(--card-pad));
    margin-left: calc(-1 * var(--card-pad));
  }
</style>
