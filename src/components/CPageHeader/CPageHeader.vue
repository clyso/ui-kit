<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  import type { BreadcrumbItem } from '../../types/breadcrumbs';
  import CBreadcrumbs from '../CBreadcrumbs/CBreadcrumbs.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /** The name of the page. It is rendered as the page's only `<h1>`. */
    title: string;

    /** One line under the title that says what the page is for. */
    description?: string;

    /** The breadcrumbs shown above the title. The `breadcrumbs` slot replaces them. */
    breadcrumbs?: BreadcrumbItem[];

    /** The accessible name of the breadcrumbs, read by screen readers. */
    breadcrumbsLabel?: string;
  }

  withDefaults(defineProps<Props>(), {
    description: undefined,
    breadcrumbs: undefined,
    breadcrumbsLabel: undefined,
  });

  defineSlots<{
    /** Content above the title, shown instead of the `breadcrumbs` prop. */
    breadcrumbs?: () => unknown;
    /** Content before the title, such as an avatar or the object's icon. */
    media?: () => unknown;
    /** Content after the title, on the same line, such as status tags. */
    status?: () => unknown;
    /** The description with markup. It replaces the `description` prop. */
    description?: () => unknown;
    /**
     * The page's buttons. They are placed on their own row under the title
     * and the description, aligned to the left.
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
        :aria-label="breadcrumbsLabel"
      />
    </slot>

    <div class="c-page-header__heading">
      <div
        v-if="$slots.media"
        class="c-page-header__media"
      >
        <slot name="media"></slot>
      </div>

      <CTitle
        class="c-page-header__title"
        :level="1"
        >{{ title }}</CTitle
      >

      <div
        v-if="$slots.status"
        class="c-page-header__status"
      >
        <slot name="status"></slot>
      </div>
    </div>

    <CText
      v-if="description || $slots.description"
      class="c-page-header__desc"
      tag="div"
    >
      <slot name="description">{{ description }}</slot>
    </CText>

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
  /* CTitle level 1; the theme's colour for it. */
  .c-page-header__title {
    --title-fg: var(--page-title-fg);

    min-width: 0;
    overflow-wrap: anywhere;
  }

  .c-page-header__status {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }

  /* CText md; the theme's colour for it. */
  .c-page-header__desc {
    --text-fg: var(--page-desc-fg);

    max-width: var(--page-desc-max-w);
    line-height: 1.5;
  }

  .c-page-header__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    margin-top: var(--space-2);
  }
</style>
