<script setup lang="ts">
  import { computed, useSlots, type VNode } from 'vue';
  import type { AnchorHTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import type { RouteTo } from '../../types/route';
  import CLoading from '../CLoading/CLoading.vue';
  import { useFirstLoad } from '../CLoading/useLoadingOverlay';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';
  import ItemLink from '../link/ItemLink.vue';

  // Native attributes (`AnchorHTMLAttributes`) go to its root: an `<a>` with
  // `href` or `to`, else a `<div>`.
  interface Props extends /* @vue-ignore */ Omit<
    AnchorHTMLAttributes,
    'title' | 'href'
  > {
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

    /** `md`; `sm` a lower strip and less padding, for a dense dashboard. */
    size?: 'md' | 'sm';

    /**
     * The whole card leads to a page of the app (vue-router): its frame
     * firms and it lifts on hover, and it takes the focus. Nothing inside it
     * may be a control then.
     */
    to?: RouteTo;

    /** The whole card is a link to an address, as `to` outside the app. */
    href?: string;

    /**
     * The content is on its way. On a first load (the content not yet
     * shown without `loading` since the card mounted), skeleton lines stand
     * in its place. On a refresh, the content stays in place, dimmed and
     * out of reach under a spinner (as `CLoading`: after 200 ms, held at
     * least 300 ms), so the card keeps its height; the head and the footer
     * stay live.
     */
    loading?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'strip',
    title: undefined,
    meta: undefined,
    description: undefined,
    flush: false,
    size: 'md',
    to: undefined,
    href: undefined,
    loading: false,
  });

  const isLink = computed(
    () => props.to !== undefined || props.href !== undefined,
  );

  defineSlots<{
    /** The payload: a table, a list, a chart, a row of facts. */
    default?: () => unknown;
    /** The title with markup of its own, in place of `title`: an `<h2>` where the card is a section of the page. */
    title?: () => unknown;
    /** At the end of the head: buttons in a strip, one tag or button in a plain card. */
    extra?: () => unknown;
    /** The description with markup of its own: a name in code, a link. */
    description?: () => unknown;
    /** Under the content, behind a rule: actions, a "View all", a last-checked note. */
    footer?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (
    name: 'default' | 'title' | 'extra' | 'description' | 'footer',
  ) => hasContent(slots[name]?.() as VNode[] | undefined);

  // Until the content has been shown, a skeleton stands in for it, as it
  // does for content not there at all; a refresh keeps it, under
  // CLoading's veil.
  const firstLoad = useFirstLoad(() => props.loading);
  const skeleton = () => firstLoad.value || (props.loading && !has('default'));
</script>

<template>
  <ItemLink
    :to="to"
    :href="href"
    class="c-card"
    :class="[
      `c-card--${variant}`,
      `c-card--${size}`,
      { 'c-card--link': isLink },
    ]"
    :aria-busy="skeleton() || undefined"
  >
    <div
      v-if="title || meta || has('title') || has('extra')"
      class="c-card__head"
    >
      <!-- A strip card's title is a capital label, a plain card's a heading
           at level 6; a heading in `#title` sits inside. -->
      <CTitle
        v-if="(title || has('title')) && variant === 'plain'"
        class="c-card__title"
        :level="6"
        tag="div"
      >
        <slot name="title">{{ title }}</slot>
      </CTitle>
      <CText
        v-else-if="title || has('title')"
        class="c-card__title"
        tag="div"
        eyebrow
      >
        <slot name="title">{{ title }}</slot>
      </CText>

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

    <CText
      v-if="description || has('description')"
      class="c-card__description"
      tag="div"
    >
      <slot name="description">{{ description }}</slot>
    </CText>

    <div
      v-if="loading || has('default')"
      class="c-card__content"
      :class="{ 'c-card__content--flush': flush && !skeleton() }"
    >
      <CSkeleton
        v-if="skeleton()"
        :repeat="3"
      />
      <CLoading
        v-else
        :loading="loading"
        :size="size"
      >
        <slot></slot>
      </CLoading>
    </div>

    <div
      v-if="has('footer')"
      class="c-card__footer"
    >
      <slot name="footer"></slot>
    </div>
  </ItemLink>
</template>

<style scoped>
  .c-card {
    --_head-h: var(--card-head-h);
    --_px: var(--card-px);
    --_pad: var(--card-pad);

    display: block;
    box-sizing: border-box;
    min-width: 0;
    font-family: var(--font-sans);
    color: var(--card-fg);
    text-decoration: none;
    background: var(--card-surface);
    border: var(--card-frame);
    border-radius: var(--card-radius);
    box-shadow: var(--card-shadow);
    transition:
      border-color var(--dur-base) var(--ease-precise),
      box-shadow var(--dur-base) var(--ease-precise),
      transform var(--dur-base) var(--ease-precise);
  }

  .c-card--sm {
    --_head-h: var(--card-head-h-sm);
    --_px: var(--card-px-sm);
    --_pad: var(--card-pad-sm);
  }

  /* A card that leads somewhere: its frame firms and it lifts on hover. */
  .c-card--link {
    cursor: pointer;
  }

  .c-card--link:hover {
    border-color: var(--card-frame-hover);
    box-shadow: var(--card-shadow-hover);
    transform: translateY(var(--card-lift));
  }

  .c-card--link:active {
    box-shadow: var(--card-shadow);
    transform: none;
  }

  .c-card--link:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* Under the content, behind the card's own rule: as tall as the strip
     whatever it holds, its words as quiet as the head's meta, and at the
     card's foot, so the feet of cards side by side line up. */
  .c-card__footer {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    box-sizing: border-box;
    min-height: var(--_head-h);
    padding: 0 var(--_px);
    margin-top: auto;
    font-size: var(--fs-xs);
    color: var(--card-meta-fg);
    border-top: var(--card-frame);
  }

  .c-card--plain > .c-card__footer {
    margin: var(--_pad) calc(-1 * var(--_pad)) calc(-1 * var(--_pad));
  }

  @media (prefers-reduced-motion: reduce) {
    .c-card {
      transition: none;
    }

    .c-card--link:hover {
      transform: none;
    }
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
    font-size: var(--fs-xs);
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
    --text-fg: var(--card-text-fg);

    line-height: var(--lh-base);
    text-wrap: pretty;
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
    min-height: var(--_head-h);
    padding: 0 var(--_px);
    border-bottom: var(--card-frame);
  }

  /* A long name gives way to the tools at the end, never the other way. */
  .c-card--strip > .c-card__head > .c-card__title {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: 1.2;
    white-space: nowrap;
    --text-eyebrow-fg: var(--card-strip-title-fg);
  }

  .c-card--strip > .c-card__description {
    padding: var(--card-strip-text-gap) var(--_px) 0;
  }

  .c-card--strip > .c-card__content {
    min-width: 0;
    padding: var(--_px);
  }

  .c-card--strip > .c-card__content--flush {
    padding: 0;
  }

  /* ── Plain: docs and marketing ── */

  .c-card--plain {
    padding: var(--_pad);
  }

  .c-card--plain > .c-card__head {
    flex-wrap: wrap;
    row-gap: var(--space-2);
    align-items: baseline;
  }

  .c-card--plain > .c-card__head > .c-card__title {
    min-width: 0;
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
    margin-right: calc(-1 * var(--_pad));
    margin-bottom: calc(-1 * var(--_pad));
    margin-left: calc(-1 * var(--_pad));
  }
</style>
