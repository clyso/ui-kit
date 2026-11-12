<script setup lang="ts">
  import type { BreadcrumbItem } from '../../types/breadcrumbs';
  import CBreadcrumbs from '../CBreadcrumbs/CBreadcrumbs.vue';

  interface Props {
    /** The page's name: the one `<h1>` of the page. */
    title: string;

    /** One line under the title saying what the page is for. */
    description?: string;

    /** The trail above the title. The `breadcrumbs` slot replaces it. */
    breadcrumbs?: BreadcrumbItem[];

    /** Accessible name of the trail. */
    breadcrumbsLabel?: string;
  }

  withDefaults(defineProps<Props>(), {
    description: undefined,
    breadcrumbs: undefined,
    breadcrumbsLabel: undefined,
  });

  defineSlots<{
    /** Above the title, in place of the `breadcrumbs` prop. */
    breadcrumbs?: () => unknown;
    /** Before the title: an avatar or the object's icon. */
    media?: () => unknown;
    /** After the title, on its line: status tags. */
    status?: () => unknown;
    /** Under the description: the page's own descriptions, rich text. */
    description?: () => unknown;
    /**
     * The page's buttons, on their own row under the title and its
     * description, on the left, never to the right of the title: on a wide
     * screen they would end up far from it, and on a laptop they wrap in odd
     * places.
     */
    actions?: () => unknown;
  }>();
</script>

<template>
  <div class="c-page-header">
    <slot name="breadcrumbs">
      <CBreadcrumbs
        v-if="breadcrumbs?.length"
        class="c-page-header__crumbs"
        :items="breadcrumbs"
        :label="breadcrumbsLabel"
      />
    </slot>

    <div class="c-page-header__heading">
      <div
        v-if="$slots.media"
        class="c-page-header__media"
      >
        <slot name="media"></slot>
      </div>

      <h1 class="c-page-header__title">{{ title }}</h1>

      <div
        v-if="$slots.status"
        class="c-page-header__status"
      >
        <slot name="status"></slot>
      </div>
    </div>

    <div
      v-if="description || $slots.description"
      class="c-page-header__desc"
    >
      <slot name="description">{{ description }}</slot>
    </div>

    <div
      v-if="$slots.actions"
      class="c-page-header__actions"
    >
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<style scoped>
  .c-page-header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
    margin-bottom: var(--space-6);
  }

  .c-page-header__crumbs {
    margin-bottom: var(--space-2);
  }

  .c-page-header__heading {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-3);
    align-items: center;
    min-width: 0;
  }

  .c-page-header__media {
    display: flex;
    flex: none;
  }

  /* The display face has one weight; anything bolder is faked by the
     browser and smudges the letters. */
  .c-page-header__title {
    min-width: 0;
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--page-title-size);
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: normal;
    overflow-wrap: anywhere;
    color: var(--page-title-fg);
  }

  .c-page-header__status {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }

  .c-page-header__desc {
    max-width: var(--page-desc-max-w);
    margin: 0;
    font-size: var(--fs-sm);
    line-height: 1.5;
    color: var(--page-desc-fg);
  }

  .c-page-header__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    margin-top: var(--space-2);
  }
</style>
