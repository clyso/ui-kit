<script setup lang="ts">
  import { computed } from 'vue';
  import type { SVGAttributes } from 'vue';
  import { iconMarkup } from '../../icons/registry';
  import type { IconName } from '../../icons/registry';
  import type { IconSize } from '../../types/icon';

  // Native attributes (`SVGAttributes`) go to its `<svg>`.
  interface Props extends /* @vue-ignore */ Omit<SVGAttributes, 'name'> {
    /**
     * The name of the icon: one from the design system's set, or one that
     * the application added with `registerIcons`. A misspelled name is a
     * type error.
     */
    name: IconName;

    /**
     * The size of the icon. `sm` (14 px): in buttons and dense rows. `md`
     * (16 px): inside text. `lg` (20 px): in table rows and lists. `xl`
     * (24 px): an icon on its own. `2xl`–`4xl` (32, 40 and 48 px): the large
     * icon of a result message in a card, a section or a page. `inherit`
     * (1em): as big as the text around it. Inside a button, the button sets
     * the size.
     */
    size?: IconSize;

    /**
     * What the icon means, read by screen readers. Set it only when no text
     * next to the icon says the same. Without it, the icon is decorative and
     * screen readers skip it.
     */
    ariaLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    size: 'md',
    ariaLabel: undefined,
  });

  const markup = computed(() => iconMarkup(props.name) ?? '');
</script>

<template>
  <svg
    class="c-icon"
    :class="`c-icon--${size}`"
    viewBox="0 0 24 24"
    focusable="false"
    :role="ariaLabel ? 'img' : undefined"
    :aria-label="ariaLabel"
    :aria-hidden="ariaLabel ? undefined : 'true'"
    v-html="markup"
  ></svg>
</template>

<style scoped>
  .c-icon {
    --_size: var(--ico-md);

    display: inline-block;
    flex: none;
    width: var(--icon-size, var(--_size));
    height: var(--icon-size, var(--_size));
    vertical-align: -0.125em;
    fill: none;
    stroke: currentcolor;
    stroke-width: var(--icon-stroke, var(--icon-stroke-default));
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .c-icon--sm {
    --_size: var(--ico-sm);
  }

  .c-icon--lg {
    --_size: var(--ico-lg);
  }

  .c-icon--xl {
    --_size: var(--ico-xl);
  }

  .c-icon--2xl {
    --_size: var(--ico-2xl);
  }

  .c-icon--3xl {
    --_size: var(--ico-3xl);
  }

  .c-icon--4xl {
    --_size: var(--ico-4xl);
  }

  .c-icon--inherit {
    --_size: 1em;
  }
</style>
