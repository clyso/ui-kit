<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import emptyDark from '../../assets/illustrations/empty-dark.svg';
  import emptyLight from '../../assets/illustrations/empty-light.svg';
  import errorDark from '../../assets/illustrations/error-dark.svg';
  import errorLight from '../../assets/illustrations/error-light.svg';
  import { hasContent } from '../../helpers/slots';
  import type { IconName } from '../../icons/registry';
  import CIcon from '../CIcon/CIcon.vue';

  interface Props {
    /** What happened, in a few words: "No buckets match these filters". */
    title?: string;

    /** The cause the user can act on, and the next step. The body slot takes markup. */
    description?: string;

    /**
     * `sm` inside a table, a card or a panel; `md` a section of a page;
     * `lg` a page that is empty as a whole, its title in the display font.
     */
    size?: 'sm' | 'md' | 'lg';

    /**
     * Colours the icon. `neutral` for empty and no results, `error` for
     * something that failed, `info`, `warning` and `success` for the rest.
     */
    type?: 'neutral' | 'info' | 'error' | 'warning' | 'success';

    /** The icon over the title. Left out, the type's own: none for `neutral`. */
    icon?: IconName;

    /**
     * A picture in place of the icon, for a `lg` result only: the first
     * screen of a new user (`empty`), a page that failed (`error`).
     */
    illustration?: 'empty' | 'error';

    /** A line to quote to support: a request ID. Every error carries one. */
    meta?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    description: undefined,
    size: 'md',
    type: 'neutral',
    icon: undefined,
    illustration: undefined,
    meta: undefined,
  });

  defineSlots<{
    /** The description with markup of its own: the filters in bold. */
    default?: () => unknown;
    /** The title with markup of its own. */
    title?: () => unknown;
    /** The next step: one button, or two. `size="sm"` buttons in a `sm` result. */
    actions?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'default' | 'title' | 'actions') =>
    hasContent(slots[name]?.());

  const TYPE_ICONS: Partial<Record<NonNullable<Props['type']>, IconName>> = {
    info: 'info',
    error: 'x-circle',
    warning: 'warning',
    success: 'check-circle',
  };

  const shownIcon = computed(() => props.icon ?? TYPE_ICONS[props.type]);

  const ILLUSTRATIONS = {
    empty: { light: emptyLight, dark: emptyDark },
    error: { light: errorLight, dark: errorDark },
  };

  const picture = computed(() =>
    props.illustration && props.size === 'lg'
      ? ILLUSTRATIONS[props.illustration]
      : undefined,
  );
</script>

<template>
  <div
    class="c-result"
    :class="[`c-result--${size}`, `c-result--${type}`]"
  >
    <!-- Both pictures are drawn and the theme shows one: the theme can be
         set on any element above, which no media query can see. -->
    <template v-if="picture">
      <img
        class="c-result__illustration c-result__illustration--light"
        :src="picture.light"
        alt=""
      />
      <img
        class="c-result__illustration c-result__illustration--dark"
        :src="picture.dark"
        alt=""
      />
    </template>
    <CIcon
      v-else-if="shownIcon"
      class="c-result__icon"
      :name="shownIcon"
    />

    <h3
      v-if="title || has('title')"
      class="c-result__title"
    >
      <slot name="title">{{ title }}</slot>
    </h3>

    <div
      v-if="description || has('default')"
      class="c-result__description"
    >
      <slot>{{ description }}</slot>
    </div>

    <span
      v-if="meta"
      class="c-result__meta"
      >{{ meta }}</span
    >

    <div
      v-if="has('actions')"
      class="c-result__actions"
    >
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<style scoped>
  /* A quiet message, not a headline: the title is the sans at 15 px, so an
     empty table never shouts louder than the page's own title. Only a page
     that is empty as a whole (lg) takes the display font. */
  .c-result {
    --icon-size: 32px;
    --icon-stroke: 1.25;

    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    width: 100%;
    padding: var(--space-9) var(--space-6);
    margin: 0 auto;
    font-family: var(--font-sans);
    text-align: center;
  }

  .c-result > * {
    flex: none;
  }

  .c-result__icon {
    margin-bottom: var(--space-3);
    color: var(--result-icon-fg, var(--fg-3));
  }

  .c-result--info .c-result__icon {
    color: var(--info);
  }

  .c-result--error .c-result__icon {
    color: var(--error);
  }

  .c-result--warning .c-result__icon {
    color: var(--warning);
  }

  .c-result--success .c-result__icon {
    color: var(--success);
  }

  .c-result__illustration {
    display: var(--result-illo-light, block);
    width: 160px;
    height: 160px;
    margin-bottom: var(--space-4);
    filter: var(--result-illo-filter, none);
  }

  .c-result__illustration--dark {
    display: var(--result-illo-dark, none);
  }

  .c-result__title {
    margin: 0;
    font-family: var(--font-sans);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.3;
    text-wrap: balance;
    color: var(--result-title-fg, var(--fg-1));
  }

  .c-result__description {
    max-width: 48ch;
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    text-wrap: pretty;
    color: var(--result-text-fg, var(--fg-2));
  }

  .c-result__description :deep(b),
  .c-result__description :deep(strong) {
    color: var(--result-strong-fg, var(--fg-1));
  }

  .c-result__meta {
    padding: 6px 10px;
    margin-top: var(--space-1);
    font-size: var(--fs-2xs);
    color: var(--result-text-fg, var(--fg-3));
    background: var(--result-meta-bg, var(--hover-overlay));
    border: var(--result-meta-frame, none);
    border-radius: var(--radius-sm);
  }

  .c-result__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: center;
    margin-top: var(--space-3);
  }

  /* Inside a table, a card or a panel. */
  .c-result--sm {
    --icon-stroke: 1.5;

    gap: 6px;
    padding: var(--space-8) var(--space-6);
  }

  .c-result--sm .c-result__icon {
    margin-bottom: var(--space-2);
  }

  .c-result--sm .c-result__description {
    max-width: 42ch;
    font-size: var(--d-text-base);
    color: var(--result-text-fg, var(--fg-3));
  }

  .c-result--sm .c-result__actions {
    margin-top: 6px;
  }

  /* A page that is empty as a whole. */
  .c-result--lg {
    --icon-size: var(--ico-4xl, 64px);

    gap: var(--space-3);
    padding: 96px var(--space-6);
  }

  .c-result--lg .c-result__icon {
    margin-bottom: var(--space-4);
  }

  .c-result--lg .c-result__title {
    font-family: var(--font-display);
    font-size: var(--fs-h4);
    font-weight: 500;
  }

  .c-result--lg .c-result__description {
    max-width: 56ch;
    font-size: var(--fs-base);
  }

  .c-result--lg .c-result__actions {
    margin-top: var(--space-5);
  }
</style>
