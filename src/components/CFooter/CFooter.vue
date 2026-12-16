<script setup lang="ts">
  import { computed, resolveComponent, warn } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLayout } from '../../composables/useLayout';
  import { useViewport } from '../../composables/useViewport';
  import { useLocale } from '../../i18n/useLocale';
  import type { FooterLink } from '../../types/footer';
  import ClysoWordmark from '../CLogo/ClysoWordmark.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<footer>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onSelect'> {
    /**
     * The row of links: About, Imprint, Privacy, Contact. A link with `href`
     * opens in a new tab, a link with `to` goes to a page of the app, and a
     * link with neither is a button that emits `select`.
     */
    items?: FooterLink[];

    /**
     * The accessible name of the row of links, read by screen readers. When
     * left out, the locale's text is used ("Footer" in English).
     */
    linksLabel?: string;

    /** Makes the CLYSO wordmark a link to this address, such as the company's site. */
    markHref?: string;

    /** The accessible name of the wordmark when it is a link, read by screen readers. */
    markLabel?: string;

    /**
     * Centres the footer: the wordmark on top, the row of links and the row
     * of details under it, each still one line. Use it on a page without a
     * menu, such as a first-run page or an error page. On a phone, the
     * footer is always centred, with the links one under another.
     */
    centered?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    items: () => [],
    linksLabel: undefined,
    markHref: undefined,
    markLabel: 'CLYSO',
    centered: false,
  });

  const emit = defineEmits<{
    /** A link without `href` or `to` was clicked. Receives the link. */
    select: [link: FooterLink];
  }>();

  defineSlots<{
    /**
     * The row of details under the links: the copyright, the address, the
     * build. Each child element is one item, and the footer draws dividers
     * between them.
     */
    meta?: () => unknown;
    /** Replaces the CLYSO wordmark. */
    mark?: () => unknown;
  }>();

  const layout = useLayout();
  const viewport = useViewport();

  const locale = useLocale();

  const linksName = computed(
    () => props.linksLabel ?? locale.value.footer.links,
  );

  const isStacked = computed(
    () => layout?.isMobile.value ?? viewport.isMobile.value,
  );

  const routerLink = computed(() => {
    if (!props.items.some((link) => link.to !== undefined && !link.href)) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved !== 'string') {
      return resolved;
    }

    warn('CFooter: `to` needs vue-router installed; drawn as a plain link.');

    return null;
  });

  function tagOf(link: FooterLink) {
    if (link.href) {
      return 'a';
    }

    if (link.to !== undefined) {
      return routerLink.value ?? 'a';
    }

    return 'button';
  }

  // Only the drawn element's own attributes: an `href: undefined` falling
  // through to RouterLink would overwrite the address it computes.
  function attrsOf(link: FooterLink) {
    if (link.href) {
      return { href: link.href, target: '_blank', rel: 'noopener noreferrer' };
    }

    if (link.to !== undefined && routerLink.value) {
      return { to: link.to };
    }

    if (link.to !== undefined) {
      return typeof link.to === 'string' ? { href: link.to } : {};
    }

    return { type: 'button' };
  }

  function onClick(link: FooterLink): void {
    if (!link.href && link.to === undefined) {
      emit('select', link);
    }
  }
</script>

<template>
  <footer
    class="c-footer"
    :class="{
      'c-footer--centered': centered || isStacked,
      'c-footer--stacked': isStacked,
    }"
  >
    <div class="c-footer__main">
      <nav
        v-if="items.length"
        class="c-footer__links-nav"
        :aria-label="linksName"
      >
        <div class="c-footer__clip">
          <ul class="c-footer__row c-footer__links">
            <li
              v-for="link in items"
              :key="link.key ?? link.label"
            >
              <component
                :is="tagOf(link)"
                v-bind="attrsOf(link)"
                class="c-footer__link"
                @click="onClick(link)"
              >
                {{ link.label }}
              </component>
            </li>
          </ul>
        </div>
      </nav>

      <div
        v-if="$slots.meta"
        class="c-footer__clip"
      >
        <div class="c-footer__row c-footer__meta">
          <slot name="meta"></slot>
        </div>
      </div>
    </div>

    <div class="c-footer__mark">
      <slot name="mark">
        <a
          v-if="markHref"
          class="c-footer__mark-link"
          :href="markHref"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="markLabel"
        >
          <ClysoWordmark class="c-footer__wordmark" />
        </a>
        <ClysoWordmark
          v-else
          class="c-footer__wordmark"
        />
      </slot>
    </div>
  </footer>
</template>

<style scoped>
  /* The wordmark stays at the end of the row; the links and the meta wrap
     inside their column instead. Only a phone puts the links one under
     another. */
  .c-footer {
    display: flex;
    gap: var(--space-5);
    align-items: flex-end;
    justify-content: space-between;
    box-sizing: border-box;
    width: 100%;
    padding: var(--footer-pad);
    border-top: var(--bw-hair) solid var(--footer-rule);
  }

  .c-footer__main {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: var(--space-6);
    min-width: 0;
  }

  .c-footer__links-nav {
    display: contents;
  }

  /* Items side by side, a hairline before each. The row is pulled left by
     one item's rule and padding, and its box clips them, so the first item
     of every line, wrapped ones too, starts flush with no rule. The clip
     box keeps 8 px of room for the focus ring. */
  .c-footer__clip {
    margin: calc(-1 * var(--space-2));
    padding: var(--space-2);
    overflow: hidden;
  }

  .c-footer__row {
    display: flex;
    flex-wrap: wrap;
    row-gap: var(--footer-line-gap);
    align-items: center;
    margin: 0 0 0 calc(-1 * (var(--space-4) + var(--bw-hair)));
    padding: 0;
    line-height: 1.2;
    list-style: none;
  }

  .c-footer__row > :deep(*) {
    padding: 0 var(--space-4);
    border-left: var(--bw-hair) solid var(--footer-rule);
  }

  .c-footer__link {
    padding: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    line-height: inherit;
    color: var(--footer-link-fg);
    text-decoration: none;
    cursor: pointer;
    background: none;
    border: 0;
    border-radius: var(--radius-sm);
    transition: color 120ms var(--ease-precise);
  }

  .c-footer__link:hover {
    color: var(--footer-link-fg-hover);
  }

  .c-footer__link:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-footer__meta {
    font-size: var(--d-text-sm);
    color: var(--footer-meta-fg);
  }

  .c-footer__mark {
    display: flex;
    flex: none;
  }

  .c-footer__mark-link {
    display: flex;
    color: inherit;
    border-radius: var(--radius-sm);
  }

  .c-footer__mark-link:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-footer__wordmark {
    display: block;
    width: auto;
    height: var(--footer-mark-h);
    fill: var(--footer-mark-fg);
  }

  /* ── Centred: a page with no menu, and a phone ── */

  .c-footer--centered {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .c-footer--centered .c-footer__mark {
    order: -1;
  }

  .c-footer--centered .c-footer__main {
    align-items: center;
  }

  .c-footer--centered .c-footer__row {
    justify-content: center;
  }

  /* ── Stacked: a phone, the links one under another ── */

  .c-footer--stacked .c-footer__main {
    gap: var(--space-7);
  }

  .c-footer--stacked .c-footer__row {
    flex-direction: column;
    gap: var(--space-4);
    margin-left: 0;
  }

  .c-footer--stacked .c-footer__meta {
    gap: var(--footer-line-gap);
  }

  .c-footer--stacked .c-footer__row > :deep(*) {
    padding: 0;
    border: 0;
  }

  @media (forced-colors: active) {
    .c-footer__wordmark {
      fill: CanvasText;
    }
  }
</style>
