<script setup lang="ts">
  import { computed, resolveComponent } from 'vue';
  import type { BreadcrumbItem } from '../../types/breadcrumbs';
  import CIcon from '../CIcon/CIcon.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  interface Props {
    /**
     * The trail, from the top down, each step a `RouterLink` to its page
     * (`to`: a path or a named route). The last step is the current page: it
     * is not a link, whatever it carries. A step with no `to` is plain text,
     * for a level with no page of its own ("S3 Management").
     */
    items: BreadcrumbItem[];

    /** Accessible name of the trail. */
    label?: string;

    /** Read out for a step that is still loading. */
    loadingLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: 'Breadcrumb',
    loadingLabel: 'Loading',
  });

  // Resolved only when a step routes, so a trail of plain steps needs no
  // router installed.
  const routerLink = computed(() =>
    props.items.some((item) => item.to !== undefined)
      ? resolveComponent('RouterLink')
      : null,
  );

  function isCurrent(index: number): boolean {
    return index === props.items.length - 1;
  }

  function isLink(item: BreadcrumbItem, index: number): boolean {
    return !isCurrent(index) && !item.loading && item.to !== undefined;
  }

  function tagOf(item: BreadcrumbItem, index: number) {
    return isLink(item, index) && routerLink.value ? routerLink.value : 'span';
  }

  function attrsOf(item: BreadcrumbItem, index: number) {
    if (isCurrent(index)) {
      return { 'aria-current': 'page' };
    }

    return isLink(item, index) ? { to: item.to } : {};
  }
</script>

<template>
  <nav
    class="c-breadcrumbs"
    :aria-label="label"
    :aria-busy="items.some((item) => item.loading) || undefined"
  >
    <ol class="c-breadcrumbs__list">
      <li
        v-for="(item, index) in items"
        :key="item.key ?? `${index}-${item.label}`"
        class="c-breadcrumbs__item"
        :class="{ 'c-breadcrumbs__item--current': isCurrent(index) }"
      >
        <span
          v-if="index > 0"
          class="c-breadcrumbs__sep"
          aria-hidden="true"
          >/</span
        >

        <component
          :is="tagOf(item, index)"
          v-bind="attrsOf(item, index)"
          class="c-breadcrumbs__crumb"
          :class="{
            'c-breadcrumbs__crumb--link': isLink(item, index),
            'c-breadcrumbs__crumb--pill': item.pill,
            'c-breadcrumbs__crumb--current': isCurrent(index),
          }"
        >
          <CSkeleton
            v-if="item.loading"
            width="72px"
            height="12px"
            :label="loadingLabel"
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
        </component>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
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

  .c-breadcrumbs__item {
    display: flex;
    flex: none;
    gap: var(--crumbs-gap);
    align-items: center;
    min-width: 0;
  }

  /* The current page gives way first on a narrow column. */
  .c-breadcrumbs__item--current {
    flex: 0 1 auto;
  }

  .c-breadcrumbs__sep {
    color: var(--crumbs-sep-fg);
  }

  .c-breadcrumbs__crumb {
    display: inline-flex;
    gap: 6px;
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
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-breadcrumbs__crumb--current {
    font-weight: var(--crumbs-current-weight);
    color: var(--crumbs-current-fg);
  }

  /* The thing the page is about. The negative margin keeps the line at the
     crumbs' height, so the page does not move when the pill appears. */
  .c-breadcrumbs__crumb--pill {
    height: 22px;
    margin: -2px 0;
    padding: 0 10px 0 8px;
    font-size: var(--fs-xs);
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
    --icon-size: 13px;
  }

  @media (max-width: 767px) {
    .c-breadcrumbs__list {
      flex-wrap: wrap;
      row-gap: 6px;
    }
  }
</style>
