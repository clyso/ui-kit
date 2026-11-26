<script setup lang="ts">
  import { computed } from 'vue';

  interface Props {
    /**
     * The heading's level, 1 to 6: its size (26, 22, 20, 18, 16, 14 px) and,
     * without `tag`, its tag `h1`–`h6`.
     */
    level?: 1 | 2 | 3 | 4 | 5 | 6;

    /**
     * The tag, when the page's outline needs another than the level's: a
     * modal's title looks like level 5 and is an `h2`. `span` or `div` for a
     * title that is not a heading (a `div` holds a heading of its own).
     */
    tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'div';

    /**
     * `accent`, the design system's display font (NeueMachina today), or
     * `sans`, the text font (Noto Sans), for a quieter heading.
     */
    font?: 'accent' | 'sans';

    /**
     * Any size in pixels, over the level's own: a hero title on a home page.
     * Left out, the level's size from the scale.
     */
    size?: number;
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

  const style = computed(() =>
    props.size === undefined ? undefined : { fontSize: `${props.size}px` },
  );
</script>

<template>
  <component
    :is="element"
    class="c-title"
    :class="[`c-title--${level}`, `c-title--${font}`]"
    :style="style"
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
</style>
