<script setup lang="ts">
  import { computed, inject, provide, useSlots, type VNode } from 'vue';
  import type { AnchorHTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import type { RouteTo } from '../../types/route';
  import CLoading from '../CLoading/CLoading.vue';
  import { useFirstLoad } from '../CLoading/useLoadingOverlay';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import { DASHBOARD_BLOCK_KEY } from '../CDashboard/context';
  import DashboardHandle from '../CDashboard/DashboardHandle.vue';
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
     * The look of the card. `strip` is made for the console: a 44 px strip
     * at the top holds the title in small capital letters, a fact beside
     * it and tools at its end, so a page with many cards stays calm and
     * the cards line up. `plain` is made for docs and marketing pages: the
     * card has padding all round, the title is a heading in the display
     * font, and a tag or a button can sit at its end.
     */
    variant?: 'strip' | 'plain';

    /**
     * The card's name: what it holds ("Recent", "Inventory") or the thing
     * it shows. In a block of a `CDashboard`, it also names the block for
     * screen readers.
     */
    title?: string;

    /** A short fact shown quietly beside the title, such as a count or "last 24 h". */
    meta?: string;

    /** One or two lines under the title that say what the card is about. The main content goes in the default slot. */
    description?: string;

    /** Removes the padding around the content, so it runs to the edges of the card. Use it for a table. */
    flush?: boolean;

    /** The size of the card. `sm` makes the strip lower and the padding smaller, for a dense dashboard. */
    size?: 'md' | 'sm';

    /**
     * Makes the whole card a link to a page of the app (a vue-router
     * route). On hover, its border gets stronger and the card lifts; it
     * can also take the keyboard focus. Do not put buttons or other
     * controls inside such a card.
     */
    to?: RouteTo;

    /** Makes the whole card a link to an address, like `to` but for pages outside the app. */
    href?: string;

    /**
     * Shows that the content is loading. On the first load (the content
     * has not yet been shown without `loading` since the card was
     * mounted), skeleton lines stand in its place. On a later refresh, the
     * content stays in place, dimmed and not clickable, under a spinner,
     * so the card keeps its height. As in `CLoading`, the spinner appears
     * after 200 ms and stays at least 300 ms. The head and the footer stay
     * usable.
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
    /** The main content: a table, a list, a chart or a row of facts. */
    default?: () => unknown;
    /** The title with its own markup, in place of `title`. For example, an `<h2>` when the card is a section of the page. */
    title?: () => unknown;
    /**
     * Content at the end of the head: buttons in a `strip` card, or one tag
     * or button in a `plain` card. In a block of a `CDashboard` that is
     * being edited, the grip that moves the block follows it.
     */
    extra?: () => unknown;
    /** The description with its own markup, such as a name in code or a link. Replaces `description`. */
    description?: () => unknown;
    /** Content under the main content, behind a dividing line: actions, a "View all" link, or a note on when the data was last checked. */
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

  // In a block of a `CDashboard` being edited, a grip at the end of the
  // head drags the block and takes the keys.
  const block = inject(DASHBOARD_BLOCK_KEY, null);
  const arranging = computed(() => block?.editable.value ?? false);

  // A card inside this one is not the block's handle.
  provide(DASHBOARD_BLOCK_KEY, null);
</script>

<template>
  <ItemLink
    :to="to"
    :href="href"
    class="c-card"
    :class="[
      `c-card--${variant}`,
      `c-card--${size}`,
      { 'c-card--link': isLink, 'c-card--block': block !== null },
    ]"
    :aria-busy="skeleton() || undefined"
  >
    <div
      v-if="title || meta || has('title') || has('extra') || arranging"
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
        v-if="has('extra') || arranging"
        class="c-card__extra"
      >
        <slot name="extra"></slot>
        <DashboardHandle
          v-if="block && arranging"
          class="c-card__grip"
          :block="block"
          :name="title"
        />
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

  /* A dashboard's block: the content takes the height the head and the
     footer leave, so a chart with `fill` can grow into it. */
  .c-card--block {
    display: flex;
    flex-direction: column;
  }

  .c-card--block > .c-card__content {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-height: 0;
  }

  .c-card--block > .c-card__content > .c-loading {
    flex: 1 1 auto;
    min-height: 0;
  }

  /* The grip's icon, not its button, lines up with the head's padding. */
  .c-card__grip {
    margin-right: calc((var(--btn-icon-xs) - var(--btn-h-xs)) / 2);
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

  /* Nothing under the text: the card's padding closes it. */
  .c-card--strip > .c-card__description:last-child {
    padding-bottom: var(--_px);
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
