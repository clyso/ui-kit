<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The text size. The pixel sizes are for cozy density; each size changes
     * with the density. `md` 13 px (the default): normal interface text.
     * `lg` 15 px: a paragraph meant for reading. `sm` 12 px: secondary text
     * beside something. `xs` 11 px: small details, such as a time or a hint.
     * `2xs` 10 px: only inside a tag or on a chart.
     */
    size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg';

    /**
     * The text colour. `default` uses the colour of the surrounding content.
     * `strong` is the brightest colour, for text that must stand out, such
     * as a name or a number. `muted` is grey, for secondary text. Smaller
     * text is usually `muted`: the colour, more than the size, shows that
     * it matters less.
     */
    tone?: 'default' | 'strong' | 'muted';

    /** Makes the text bold (weight 600), so it stands out without changing size. */
    strong?: boolean;

    /**
     * Shows the text as a small label above a block: 10 px capital letters
     * with extra letter spacing, in a muted colour. `size` is ignored.
     */
    eyebrow?: boolean;

    /** Uses the monospaced font, where all digits have the same width. Use it for an id, a version or a number. */
    mono?: boolean;

    /**
     * The HTML element to render: `span` (the default) inside a line of text,
     * `p` for a paragraph, `div` for a block.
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
