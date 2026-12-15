<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';

  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The heading's level, from 1 to 6. It sets the size (26, 22, 20, 18, 16
     * or 14 px) and, unless `tag` is set, the HTML tag (`h1`–`h6`).
     */
    level?: 1 | 2 | 3 | 4 | 5 | 6;

    /**
     * The HTML tag, when the page structure needs a different one than the
     * level gives. For example, a modal's title looks like level 5 but is an
     * `h2`. Use `span` or `div` for a title that is not a heading (a `div`
     * can contain a heading element of its own).
     */
    tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div';

    /**
     * The font. `accent` is the design system's display font (NeueMachina if
     * the app loads it, see Theming; otherwise Noto Sans). `sans` is the
     * text font (Noto Sans), for a quieter heading.
     */
    font?: 'accent' | 'sans';

    /**
     * Gives the heading the look of another level, for example an `h2` that
     * looks like level 1. `display` is the design system's largest size, for
     * the big title at the top of a home page. When left out, the heading
     * uses the size of its `level`.
     */
    size?: 1 | 2 | 3 | 4 | 5 | 6 | 'display';
  }

  const props = withDefaults(defineProps<Props>(), {
    level: 2,
    tag: undefined,
    font: 'accent',
    size: undefined,
  });

  defineSlots<{
    /** The heading's text. */
    default?: () => unknown;
  }>();

  const element = computed(() => props.tag ?? `h${props.level}`);
</script>

<template>
  <component
    :is="element"
    class="c-title"
    :class="[`c-title--${size ?? level}`, `c-title--${font}`]"
  >
    <slot></slot>
  </component>
</template>

<style scoped>
  /* Six levels on the kit's scale. No margin: the layout around it sets
     the space. */
  .c-title {
    margin: 0;
  }

  /* Weak, so a component's class on it sets its own line height. */
  :where(.c-title) {
    font-family: var(--title-font-accent);
    font-weight: var(--title-weight);
    line-height: var(--title-lh);
    letter-spacing: var(--title-tracking);
    color: var(--title-fg);
  }

  .c-title--sans {
    font-family: var(--title-font-sans);
  }

  .c-title--1 {
    font-size: var(--title-1-size);
    font-weight: var(--title-1-weight);
  }

  .c-title--2 {
    font-size: var(--title-2-size);
  }

  .c-title--3 {
    font-size: var(--title-3-size);
  }

  .c-title--4 {
    font-size: var(--title-4-size);
  }

  .c-title--5 {
    font-size: var(--title-5-size);
  }

  .c-title--6 {
    font-size: var(--title-6-size);
  }

  .c-title--display {
    font-size: var(--title-display-size);
    font-weight: var(--title-1-weight);
  }
</style>
