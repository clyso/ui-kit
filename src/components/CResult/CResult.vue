<script setup lang="ts">
  import { computed, shallowRef, useSlots, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import { STATUS_ICONS } from '../../helpers/statusIcons';
  import type { IconName } from '../../icons/registry';
  import CIcon from '../CIcon/CIcon.vue';
  import CText from '../CText/CText.vue';
  import CTitle from '../CTitle/CTitle.vue';
  import ResultActions from './ResultActions.vue';
  import {
    type Illustration,
    loadedIllustration,
    loadIllustration,
  } from './illustrations';

  // Native attributes (`HTMLAttributes`) go to the root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'title' | 'color'
  > {
    /**
     * What happened, in a few words, such as "No buckets match these filters".
     */
    title?: string;

    /**
     * The reason the user can act on, and the next step. For markup, use the
     * default slot.
     */
    description?: string;

    /**
     * Fits the result to the height of the block it stands in: `xs` for a
     * dropdown list or a small widget (the title alone reads best there), `sm`
     * for a table, a card or a panel, `md` for a section of a page, and `lg`
     * for a page that is empty as a whole, with the title in the display font.
     */
    size?: 'xs' | 'sm' | 'md' | 'lg';

    /**
     * The colour of the icon: `neutral` for an empty list and no results,
     * `error` for something that failed, and `info`, `warning` or `success` for
     * other cases.
     */
    color?: 'neutral' | 'info' | 'error' | 'warning' | 'success';

    /**
     * The icon above the title, by name. When left out, each `color` has its
     * own icon; `neutral` has none.
     */
    icon?: IconName;

    /**
     * A picture in place of the icon, scaled with the result: `empty` for the
     * first screen of a new user, `error` for a page that failed.
     */
    illustration?: 'empty' | 'error';

    /**
     * The heading level of the title (`h2` to `h6`), to fit the outline of the
     * page.
     */
    level?: 2 | 3 | 4 | 5 | 6;

    /**
     * A line the user can quote to support, such as a request ID. Every error
     * should have one.
     */
    meta?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    description: undefined,
    size: 'md',
    color: 'neutral',
    icon: undefined,
    illustration: undefined,
    meta: undefined,
    level: 3,
  });

  defineSlots<{
    /**
     * The description with markup, such as the filters in bold. Use it instead
     * of `description`.
     */
    default?: () => unknown;
    /** The title with markup. Use it instead of `title`. */
    title?: () => unknown;
    /**
     * The next step: the main button first, then at most one more as a `link`
     * button. The buttons stand side by side in an `xs` or `sm` result and one
     * under the other in `md` and `lg`. A button without a `size` takes the
     * result's size (`md` in an `lg` result).
     */
    actions?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'default' | 'title' | 'actions') =>
    hasContent(slots[name]?.());

  // `neutral` has no icon of its own.
  const TYPE_ICONS: Partial<Record<NonNullable<Props['color']>, IconName>> =
    STATUS_ICONS;

  // The buttons in `#actions` take the result's size: `md` on a page.
  const buttonSize = computed(() => (props.size === 'lg' ? 'md' : props.size));

  // The title and the text on the kit's scale, by the result's size.
  const TITLE_LEVELS = { xs: 6, sm: 4, md: 3, lg: 1 } as const;
  const TEXT_SIZES = { xs: 'sm', sm: 'md', md: 'md', lg: 'lg' } as const;

  const shownIcon = computed(() => props.icon ?? TYPE_ICONS[props.color]);

  // The picture loads when it is first shown; its place is kept at its
  // size meanwhile, so nothing moves when it arrives.
  const picture = shallowRef<Illustration>();

  watch(
    () => props.illustration,
    (name) => {
      picture.value = name ? loadedIllustration(name) : undefined;

      if (name && !picture.value) {
        void loadIllustration(name).then((loaded) => {
          if (props.illustration === name) {
            picture.value = loaded;
          }
        });
      }
    },
    { immediate: true },
  );
</script>

<template>
  <div
    class="c-result"
    :class="[`c-result--${size}`, `c-result--${color}`]"
  >
    <!-- Both pictures are drawn and the theme shows one: the theme can be
         set on any element above, which no media query can see. -->
    <template v-if="illustration">
      <img
        class="c-result__illustration c-result__illustration--light"
        :src="picture?.light"
        alt=""
      />
      <img
        class="c-result__illustration c-result__illustration--dark"
        :src="picture?.dark"
        alt=""
      />
    </template>
    <CIcon
      v-else-if="shownIcon"
      class="c-result__icon"
      :name="shownIcon"
    />

    <CTitle
      v-if="title || has('title')"
      class="c-result__title"
      :level="TITLE_LEVELS[size]"
      :tag="`h${level}`"
      :font="size === 'lg' ? 'accent' : 'sans'"
    >
      <slot
        v-if="has('title')"
        name="title"
      ></slot>
      <template v-else>{{ title }}</template>
    </CTitle>

    <CText
      v-if="description || has('default')"
      class="c-result__description"
      tag="div"
      :size="TEXT_SIZES[size]"
    >
      <!-- A slot passed but empty (a wrapper that always forwards it)
           leaves the description in place. -->
      <slot v-if="has('default')"></slot>
      <template v-else>{{ description }}</template>
    </CText>

    <span
      v-if="meta"
      class="c-result__meta"
      >{{ meta }}</span
    >

    <ResultActions
      v-if="has('actions')"
      :size="buttonSize"
    >
      <slot name="actions"></slot>
    </ResultActions>
  </div>
</template>

<style scoped>
  /* One rhythm for every size: the icon apart from the message, the title
     and the text close together (one thought), the actions furthest away,
     and the second action a clear step under the first. Each size sets
     the steps; the parts read them. Only a page that is empty as a whole
     (lg) takes the display font. */
  .c-result {
    --icon-size: var(--result-icon-md);
    --icon-stroke: 1.25;
    --_illo: var(--result-illo-md);
    --_icon-gap: var(--space-5);
    --_text-gap: var(--space-2);
    --_meta-gap: var(--space-3);
    --_actions-gap: var(--space-6);
    --_buttons-gap: var(--space-5);

    display: flex;
    flex-direction: column;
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

  .c-result__icon,
  .c-result__illustration {
    margin-bottom: var(--_icon-gap);
  }

  .c-result__icon {
    color: var(--result-icon-fg);
  }

  .c-result--info .c-result__icon {
    color: var(--result-info);
  }

  .c-result--error .c-result__icon {
    color: var(--result-error);
  }

  .c-result--warning .c-result__icon {
    color: var(--result-warning);
  }

  .c-result--success .c-result__icon {
    color: var(--result-success);
  }

  .c-result__illustration {
    display: var(--result-illo-light, block);
    width: var(--_illo);
    height: var(--_illo);
    filter: var(--result-illo-filter, none);
  }

  .c-result__illustration--dark {
    display: var(--result-illo-dark, none);
  }

  /* CTitle and CText on the scale, by the result's size, in the theme's
     colours. */
  .c-result__title {
    --title-fg: var(--result-title-fg);

    text-wrap: balance;
  }

  .c-result .c-result__description {
    --text-fg: var(--result-text-fg);
    /* Bold here, a `b` or the kit's CText, in the result's strong colour. */
    --text-strong-fg: var(--result-strong-fg);

    max-width: 48ch;
    margin: var(--_text-gap) 0 0;
    line-height: 1.55;
    text-wrap: pretty;
  }

  .c-result__description :deep(b),
  .c-result__description :deep(strong) {
    color: var(--result-strong-fg);
  }

  .c-result__meta {
    padding: var(--result-meta-pad);
    margin-top: var(--_meta-gap);
    font-size: var(--d-text-meta);
    color: var(--result-muted-fg);
    background: var(--result-meta-bg);
    border: var(--result-meta-frame, none);
    border-radius: var(--radius-sm);
  }

  /* One under the other: the main step, then a quiet one under it. */
  .c-result__actions {
    display: flex;
    flex-direction: column;
    gap: var(--_buttons-gap);
    align-items: center;
    margin-top: var(--_actions-gap);
  }

  /* A dropdown's list, a small widget: a small icon and the title. */
  .c-result--xs {
    --icon-size: var(--result-icon-xs);
    --icon-stroke: 1.5;
    --_illo: var(--result-illo-xs);
    --_icon-gap: var(--space-3);
    --_text-gap: var(--space-1);
    --_meta-gap: var(--space-2);
    --_actions-gap: var(--space-4);
    --_buttons-gap: var(--space-3);

    padding: var(--space-4) var(--space-3);
  }

  /* Inside a table, a card or a panel. */
  .c-result--sm {
    --icon-size: var(--result-icon-sm);
    --icon-stroke: 1.5;
    --_illo: var(--result-illo-sm);
    --_icon-gap: var(--space-4);
    --_text-gap: var(--space-1);
    --_meta-gap: var(--space-3);
    --_actions-gap: var(--space-5);
    --_buttons-gap: var(--space-4);

    padding: var(--space-8) var(--space-6);
  }

  /* Little room: the steps side by side. */
  .c-result--xs .c-result__actions,
  .c-result--sm .c-result__actions {
    flex-flow: row wrap;
    justify-content: center;
  }

  .c-result--xs .c-result__description,
  .c-result--sm .c-result__description {
    --text-fg: var(--result-muted-fg);

    max-width: 42ch;
  }

  /* A page that is empty as a whole. */
  .c-result--lg {
    --icon-size: var(--result-icon-lg);
    --_illo: var(--result-illo-lg);
    --_icon-gap: var(--space-7);
    --_text-gap: var(--space-3);
    --_meta-gap: var(--space-4);
    --_actions-gap: var(--space-7);
    --_buttons-gap: var(--space-6);

    padding: var(--space-12) var(--space-6);
  }

  .c-result--lg .c-result__description {
    max-width: 56ch;
  }

  /* Forced colours leave an icon its own colour, a theme's, which can
     vanish on the system's ground: it takes the text's. */
  @media (forced-colors: active) {
    .c-result .c-result__icon {
      color: CanvasText;
    }
  }
</style>
