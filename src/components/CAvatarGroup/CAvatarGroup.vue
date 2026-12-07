<!--
  Several people as overlapping avatars, given as `items`: reviewers,
  owners, who is on call; `max` shows the first few and one `+N` for the
  rest.
-->
<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type {
    AvatarGroupItem,
    AvatarShape,
    AvatarSize,
  } from '../../types/avatar';
  import CAvatar from '../CAvatar/CAvatar.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** The people, in order: the first ones are shown. */
    items: AvatarGroupItem[];

    /**
     * The most avatars shown; past it, the rest are one `+N` whose tooltip
     * names them. Left out, all are shown.
     */
    max?: number;

    /** Every avatar's size. */
    size?: AvatarSize;

    /** The shape of those that do not give their own. */
    shape?: AvatarShape;

    /** What the group is, for a screen reader: "Reviewers". */
    ariaLabel?: string;

    /** The `+N`'s accessible name: "3 more: Anna, Ben, Chloe". */
    moreLabel?: (count: number, names: string[]) => string;
  }

  const props = withDefaults(defineProps<Props>(), {
    max: undefined,
    size: 'md',
    shape: 'circle',
    ariaLabel: undefined,
    moreLabel: (count: number, names: string[]) =>
      `${count} more: ${names.join(', ')}`,
  });

  // A `+N` in place of one avatar never hides just one: then that one is
  // shown instead.
  const shown = computed(() => {
    const { items, max } = props;

    if (max === undefined || items.length <= max) {
      return items;
    }

    return items.slice(0, Math.max(0, max - 1));
  });

  const hidden = computed(() => props.items.slice(shown.value.length));
  const hiddenNames = computed(() => hidden.value.map((item) => item.name));
</script>

<template>
  <div
    class="c-avatar-group"
    :class="`c-avatar-group--${size}`"
    role="group"
    :aria-label="ariaLabel"
  >
    <span
      v-for="(item, index) in shown"
      :key="`${index}:${item.name}`"
      class="c-avatar-group__item"
      :class="{
        'c-avatar-group__item--square': (item.shape ?? shape) === 'square',
      }"
    >
      <CAvatar
        :name="item.name"
        :src="item.src"
        :initials="item.initials"
        :size="size"
        :shape="item.shape ?? shape"
      />
    </span>

    <CTooltip
      v-if="hidden.length"
      :content="hiddenNames.join(', ')"
    >
      <span
        class="c-avatar-group__item c-avatar-group__more"
        :class="{ 'c-avatar-group__item--square': shape === 'square' }"
        tabindex="0"
        role="img"
        :aria-label="moreLabel(hidden.length, hiddenNames)"
      >
        <CAvatar
          :initials="`+${hidden.length}`"
          :size="size"
          :shape="shape"
          decorative
        />
      </span>
    </CTooltip>
  </div>
</template>

<style scoped>
  /* Avatars overlap by an eighth, so the letters stay whole, each in a
     ring of the ground so the edge of the one below reads. */
  .c-avatar-group {
    --_overlap: calc(var(--avatar-md) / -8);

    display: inline-flex;
    align-items: center;
  }

  .c-avatar-group--xs {
    --_overlap: calc(var(--avatar-xs) / -8);
  }

  .c-avatar-group--sm {
    --_overlap: calc(var(--avatar-sm) / -8);
  }

  .c-avatar-group--lg {
    --_overlap: calc(var(--avatar-lg) / -8);
  }

  /* Positioned, so each one, its ring with it, is drawn over the one
     before it in order. */
  .c-avatar-group__item {
    position: relative;
    display: inline-flex;
    border-radius: 50%;
    box-shadow: 0 0 0 var(--avatar-group-ring-w) var(--avatar-group-ring);
  }

  .c-avatar-group__item + .c-avatar-group__item {
    margin-left: var(--_overlap);
  }

  .c-avatar-group__item--square {
    border-radius: var(--avatar-square-radius);
  }

  .c-avatar-group__more {
    cursor: default;
    outline: none;
  }

  .c-avatar-group__more:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--avatar-focus-ring);
  }
</style>
