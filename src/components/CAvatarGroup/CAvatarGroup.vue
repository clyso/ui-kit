<!--
  Shows several people as a row of overlapping avatars, such as reviewers,
  owners or who is on call. Pass the people in `items`; with `max`, the
  first few are shown and one `+N` circle stands for the rest.
-->
<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type {
    AvatarGroupItem,
    AvatarShape,
    AvatarSize,
  } from '../../types/avatar';
  import CAvatar from '../CAvatar/CAvatar.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** The people to show, in order. When `max` cuts the row, the first ones are shown. */
    items: AvatarGroupItem[];

    /**
     * The largest number of circles in the row, the `+N` circle included.
     * The people who do not fit are shown as one `+N` circle, and its
     * tooltip lists their names. When it is not set, everyone is shown.
     */
    max?: number;

    /** The size of every avatar in the group. */
    size?: AvatarSize;

    /** The shape of the avatars whose item does not set its own `shape`. */
    shape?: AvatarShape;

    /** A name for the whole group that screen readers read, such as "Reviewers". */
    ariaLabel?: string;

    /**
     * A function that returns the accessible name of the `+N` circle from
     * the number and the names of the hidden people. When it is not set, the
     * locale's text is used ("3 more: Anna, Ben, Chloe" in English).
     */
    moreLabel?: (count: number, names: string[]) => string;
  }

  const props = withDefaults(defineProps<Props>(), {
    max: undefined,
    size: 'md',
    shape: 'circle',
    ariaLabel: undefined,
    moreLabel: undefined,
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

  const locale = useLocale();

  const moreName = computed(() =>
    (props.moreLabel ?? locale.value.avatarGroup.more)(
      hidden.value.length,
      hiddenNames.value,
    ),
  );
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
        :aria-label="moreName"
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
