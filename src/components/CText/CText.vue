<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * Sizes in cozy; each follows the density. `md` 13 px, the interface's
     * text (the default); `lg` 15 px, a paragraph to read; `sm` 12 px,
     * secondary text beside something; `xs` 11 px, meta (a time, a hint);
     * `2xs` 10 px, inside a tag or on a chart.
     */
    size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg';

    /**
     * The colour: `default` takes the colour of where it stands, `strong`
     * the brightest for what must stand out (a name, a number), `muted`
     * grey for what is secondary. Smaller text is usually
     * `muted`: the colour, not the pixel, tells the two apart.
     */
    tone?: 'default' | 'strong' | 'muted';

    /** Bold, 600: a word that stands out within the same size. */
    strong?: boolean;

    /**
     * A label over a block: 10 px capitals, spaced, muted. It takes no
     * `size`.
     */
    eyebrow?: boolean;

    /** The monospaced font, with even digits: an id, a version, a number. */
    mono?: boolean;

    /**
     * The element: `span` within a line (the default), `p` for a paragraph,
     * `div` for a block.
     */
    tag?: 'span' | 'p' | 'div';
  }

  withDefaults(defineProps<Props>(), {
    size: 'md',
    tone: 'default',
    strong: false,
    eyebrow: false,
    mono: false,
    tag: 'span',
  });

  defineSlots<{
    /** The text. */
    default?: () => unknown;
  }>();
</script>

<template>
  <component
    :is="tag"
    class="c-text"
    :class="[
      `c-text--${size}`,
      `c-text--${tone}`,
      {
        'c-text--bold': strong,
        'c-text--eyebrow': eyebrow,
        'c-text--mono': mono,
      },
    ]"
  >
    <slot></slot>
  </component>
</template>

<style scoped>
  /* Text on the kit's scale, 10 to 15 px in cozy. The colour and the line
     height are the place's (a page, a modal's body, a high-contrast white);
     `tone` sets a colour of its own. No margin: a component that spaces it
     out names its block too (`.c-result .c-result__description`). */
  .c-text {
    margin: 0;
    font-family: var(--text-font);
    color: var(--text-fg, inherit);
  }

  .c-text--2xs {
    font-size: var(--text-2xs-size);
  }

  .c-text--xs {
    font-size: var(--text-xs-size);
  }

  .c-text--sm {
    font-size: var(--text-sm-size);
  }

  .c-text--md {
    font-size: var(--text-md-size);
  }

  .c-text--lg {
    font-size: var(--text-lg-size);
  }

  .c-text--strong {
    color: var(--text-strong-fg);
  }

  .c-text--muted {
    color: var(--text-muted-fg);
  }

  .c-text--bold {
    font-weight: var(--text-strong-weight);
  }

  .c-text--mono {
    font-family: var(--text-mono-font);
    font-variant-numeric: tabular-nums;
  }

  .c-text.c-text--eyebrow {
    font-size: var(--text-eyebrow-size);
    font-weight: var(--text-eyebrow-weight);
    letter-spacing: var(--text-eyebrow-tracking);
    text-transform: uppercase;
    color: var(--text-eyebrow-fg);
  }
</style>
