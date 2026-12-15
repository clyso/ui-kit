<script setup lang="ts">
  import { computed, resolveComponent, warn } from 'vue';
  import type { FunctionalComponent, HTMLAttributes } from 'vue';
  import { useLayout } from '../../composables/useLayout';
  import { useViewport } from '../../composables/useViewport';
  import { useLocale } from '../../i18n/useLocale';
  import type { BreadcrumbItem } from '../../types/breadcrumbs';
  import CIcon from '../CIcon/CIcon.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<nav>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The steps of the trail, from the top level down. A step with `to` (a
     * path or a named route) is a `RouterLink` to its page. The last step is
     * the current page and is never a link, even if it has `to`. A step
     * without `to` is plain text, for a level that has no page of its own
     * ("S3 Management").
     */
    items: BreadcrumbItem[];

    /**
     * The accessible name of the trail, read by screen readers. When left
     * out, the locale's text is used ("Breadcrumb" in English).
     */
    ariaLabel?: string;

    /**
     * What screen readers say for a step that is still loading. When left
     * out, the locale's text is used ("Loading" in English).
     */
    loadingLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    ariaLabel: undefined,
    loadingLabel: undefined,
  });

  const layout = useLayout();
  const viewport = useViewport();

  const locale = useLocale();

  const words = computed(() => ({
    label: props.ariaLabel ?? locale.value.breadcrumbs.label,
    loading: props.loadingLabel ?? locale.value.common.loading,
  }));

  const isMobile = computed(
    () => layout?.isMobile.value ?? viewport.isMobile.value,
  );

  // Resolved only when a step routes, so a trail of plain steps needs no
  // router installed.
  // Takes RouterLink's place when no router is installed: the same slot,
  // with the address as it is given and the browser to follow it.
  const PlainLink: FunctionalComponent<{ to: unknown }> = (
    linkProps,
    { slots },
  ) =>
    slots.default?.({
      href: typeof linkProps.to === 'string' ? linkProps.to : undefined,
      navigate: () => undefined,
    });

  PlainLink.props = ['to', 'custom'];

  const routerLink = computed(() => {
    if (!props.items.some((item) => item.to !== undefined)) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved !== 'string') {
      return resolved;
    }

    warn(
      'CBreadcrumbs: `to` needs vue-router installed; drawn as a plain link.',
    );

    return PlainLink;
  });

  function isCurrent(index: number): boolean {
    return index === props.items.length - 1;
  }

  function isLink(item: BreadcrumbItem, index: number): boolean {
    return !isCurrent(index) && !item.loading && item.to !== undefined;
  }
</script>

<template>
  <nav
    class="c-breadcrumbs"
    :class="{ 'c-breadcrumbs--mobile': isMobile }"
    :aria-label="words.label"
    :aria-busy="items.some((item) => item.loading) || undefined"
  >
    <ol class="c-breadcrumbs__list">
      <li
        v-for="(item, index) in items"
        :key="item.key ?? `${index}-${item.label}`"
        class="c-breadcrumbs__item"
        :class="{ 'c-breadcrumbs__item--current': isCurrent(index) }"
      >
        <component
          :is="routerLink"
          v-if="isLink(item, index) && routerLink"
          v-slot="{ href, navigate }"
          :to="item.to"
          custom
        >
          <a
            class="c-breadcrumbs__crumb c-breadcrumbs__crumb--link"
            :class="{ 'c-breadcrumbs__crumb--pill': item.pill }"
            :href="href"
            @click="navigate"
          >
            <CIcon
              v-if="item.icon"
              class="c-breadcrumbs__icon"
              :name="item.icon"
              size="inherit"
            />
            <span class="c-breadcrumbs__label">{{ item.label }}</span>
          </a>
        </component>

        <span
          v-else
          class="c-breadcrumbs__crumb"
          :class="{
            'c-breadcrumbs__crumb--pill': item.pill,
            'c-breadcrumbs__crumb--current': isCurrent(index),
          }"
          :aria-current="isCurrent(index) ? 'page' : undefined"
        >
          <CSkeleton
            v-if="item.loading"
            width="72px"
            height="12px"
            :aria-label="words.loading"
          />

          <template v-else>
            <CIcon
              v-if="item.icon"
              class="c-breadcrumbs__icon"
              :name="item.icon"
              size="inherit"
            />
            <span class="c-breadcrumbs__label">{{ item.label }}</span>
          </template>
        </span>

        <!-- After the step, not before the next: a wrapped line starts
             with a step. -->
        <span
          v-if="!isCurrent(index)"
          class="c-breadcrumbs__sep"
          aria-hidden="true"
          >/</span
        >
      </li>
    </ol>
  </nav>
</template>

<style scoped>
  .c-breadcrumbs {
    min-width: 0;
  }

  .c-breadcrumbs__list {
    display: flex;
    gap: var(--crumbs-gap);
    align-items: center;
    min-width: 0;
    margin: 0;
    padding: 0;
    font-size: var(--crumbs-font);
    line-height: var(--crumbs-line);
    white-space: nowrap;
    list-style: none;
  }

  /* On a narrow column the steps share the room, none past its own width:
     a short step stays whole, long ones end in an ellipsis, and the current
     page keeps twice a step's share. */
  .c-breadcrumbs__item {
    display: flex;
    flex: 1 1 0;
    gap: var(--crumbs-gap);
    align-items: center;
    min-width: 0;
    max-width: max-content;
  }

  .c-breadcrumbs__item--current {
    flex-grow: 2;
  }

  .c-breadcrumbs__sep {
    flex: none;
    color: var(--crumbs-sep-fg);
  }

  .c-breadcrumbs__crumb {
    display: inline-flex;
    gap: var(--crumbs-icon-gap);
    align-items: center;
    min-width: 0;
    color: var(--crumbs-fg);
    text-decoration: none;
    border-radius: var(--radius-sm);
    transition: color 120ms var(--ease-precise);
  }

  .c-breadcrumbs__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .c-breadcrumbs__crumb--link:hover {
    color: var(--crumbs-fg-hover);
  }

  .c-breadcrumbs__crumb--link:active {
    color: var(--crumbs-fg-press);
    background: var(--crumbs-bg-press, transparent);
  }

  .c-breadcrumbs__crumb--link:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-breadcrumbs__crumb--current {
    font-weight: var(--crumbs-current-weight);
    color: var(--crumbs-current-fg);
  }

  /* The thing the page is about. The negative margin keeps the line at the
     crumbs' height, so the page does not move when the pill appears. */
  .c-breadcrumbs__crumb--pill {
    height: var(--crumbs-pill-h);
    margin: calc((var(--crumbs-line) - var(--crumbs-pill-h)) / 2) 0;
    padding: var(--crumbs-pill-pad);
    font-size: var(--d-text-sm);
    color: var(--crumbs-pill-fg);
    background: var(--crumbs-pill-bg);
    border: var(--bw-hair) solid var(--crumbs-pill-border);
    border-radius: var(--radius-pill);
  }

  .c-breadcrumbs__crumb--pill.c-breadcrumbs__crumb--link:hover {
    color: var(--crumbs-fg-hover);
    border-color: var(--crumbs-fg-hover);
  }

  .c-breadcrumbs__icon {
    --icon-size: var(--crumbs-icon);
  }

  .c-breadcrumbs--mobile .c-breadcrumbs__list {
    flex-wrap: wrap;
    row-gap: var(--crumbs-row-gap);
  }

  /* Sized by their content, or they would all fit on one line. */
  .c-breadcrumbs--mobile .c-breadcrumbs__item {
    flex: 0 1 auto;
  }
</style>
