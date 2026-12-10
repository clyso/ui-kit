<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  import CStack from '../CStack/CStack.vue';
  import type {
    StackAlign,
    StackGap,
    StackJustify,
    StackTag,
  } from '../../types/stack';

  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The space between the items, a step of the spacing scale by its name:
     * `2`, the default, 8 px, as the kit's own rows of buttons; `1` 4 px for
     * tags; `3` 12, `4` 16 and on (`--space-*`). `stack` follows the
     * density. Between wrapped lines too.
     */
    gap?: StackGap;

    /**
     * How the items line up in the row: `center`, the default, on their
     * middles, so a button and a tag sit level; `start` at the top; `end`
     * at the bottom, a button level with the boxes of fields labelled above
     * them; `baseline` on their first line of text; `stretch` as tall as
     * the tallest.
     */
    align?: StackAlign;

    /**
     * Where the items gather in the row: `start` (the default), `center`,
     * `end` (buttons at the right of what they act on), or the free space
     * shared between them: `space-between` puts the first at the left and
     * the last at the right (a heading and its button, a toolbar's filters
     * and its action), `space-around`, `space-evenly`.
     */
    justify?: StackJustify;

    /**
     * Items that do not fit go to the next line, `gap` apart, so a narrow
     * column or a phone never scrolls sideways. `false` keeps them on one
     * line: they shrink as far as they can, and what still does not fit
     * runs past the row's end.
     */
    wrap?: boolean;

    /**
     * The element: `div` (the default), `nav` for a row of links, `header`,
     * `footer`, `section`; `ul` or `ol` for a list, whose items are `li`,
     * shown without bullets and still read as a list; `li` for a row that is
     * an item of a list (a `CStack` with `tag="ul"`).
     */
    tag?: StackTag;
  }

  // A horizontal `CStack` with the defaults of a row of small items.
  withDefaults(defineProps<Props>(), {
    gap: '2',
    align: 'center',
    justify: 'start',
    wrap: true,
    tag: 'div',
  });

  defineSlots<{
    /** The items, laid out without a wrapper around each. */
    default?: () => unknown;
  }>();
</script>

<template>
  <CStack
    direction="horizontal"
    :gap="gap"
    :align="align"
    :justify="justify"
    :wrap="wrap"
    :tag="tag"
  >
    <slot></slot>
  </CStack>
</template>
