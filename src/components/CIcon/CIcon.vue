<script setup lang="ts">
  import { computed } from 'vue';
  import type { SVGAttributes } from 'vue';
  import { iconMarkup } from '../../icons/registry';
  import type { IconName } from '../../icons/registry';
  import type { IconSize } from '../../types/icon';

  // Native attributes (`SVGAttributes`) go to its `<svg>`.
  interface Props extends /* @vue-ignore */ Omit<SVGAttributes, 'name'> {
    /**
     * An icon of the design-system set, or one the application added with
     * `registerIcons`. A misspelled name is a type error.
     */
    name: IconName;

    /**
     * `sm` 14 in buttons and dense rows, `md` 16 inline, `lg` 20 in table rows
     * and lists, `xl` 24 standalone, `2xl`–`4xl` (32, 40, 48) for the result
     * icon of a card, a section or a page. `inherit` is 1em: as big as the
     * text it sits in. Inside a button the button sizes it.
     */
    size?: IconSize;

    /**
     * What the icon means, for assistive technology. Give it only when no
     * text beside the icon says it; without it the icon is decorative and
     * hidden from screen readers.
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
