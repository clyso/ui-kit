<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type {
    BooleanIndicatorSize,
    BooleanLabels,
  } from '../../types/boolean';
  import CIcon from '../CIcon/CIcon.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** The value: `true` (yes), `false` (no), or `null` when it is not known, for example not loaded yet or not applicable. */
    value: boolean | null;

    /**
     * Words to show instead of the default ones, such as
     * `{ yes: 'On', no: 'Off' }`. The word is always shown; the icon and the
     * colour only support it. A word you leave out comes from the locale
     * ("Yes", "No", "Unknown" in English).
     */
    labels?: Partial<BooleanLabels>;

    /** The size: `sm` for a table row or a dense list, `md` next to body text. */
    size?: BooleanIndicatorSize;
  }

  const props = withDefaults(defineProps<Props>(), {
    labels: () => ({}),
    size: 'md',
  });

  const locale = useLocale();

  // `undefined` from a record with the field missing reads as unknown.
  const state = computed(() =>
    props.value === true ? 'yes' : props.value === false ? 'no' : 'unknown',
  );

  const text = computed(
    () =>
      props.labels[state.value] ?? locale.value.booleanIndicator[state.value],
  );
</script>

<template>
  <span
    class="c-boolean"
    :class="[`c-boolean--${state}`, `c-boolean--${size}`]"
  >
    <CIcon
      v-if="state === 'yes'"
      class="c-boolean__icon"
      name="check-circle"
    />
    <CIcon
      v-else-if="state === 'no'"
      class="c-boolean__icon"
      name="x-circle"
    />
    <CIcon
      v-else
      class="c-boolean__icon"
      name="minus-circle"
    />
    <span class="c-boolean__label">{{ text }}</span>
  </span>
</template>

<style scoped>
  .c-boolean {
    --_icon: var(--bool-icon-md);

    display: inline-flex;
    gap: var(--bool-gap);
    align-items: center;
    max-width: 100%;
    font-size: var(--bool-fs-md);
    line-height: 1.4;
    vertical-align: middle;
    color: var(--_fg);
  }

  .c-boolean--sm {
    --_icon: var(--bool-icon-sm);

    font-size: var(--bool-fs-sm);
  }

  .c-boolean--yes {
    --_fg: var(--bool-yes-fg);
    --_ink: var(--bool-yes-icon);
  }

  .c-boolean--no {
    --_fg: var(--bool-no-fg);
    --_ink: var(--bool-no-icon);
  }

  .c-boolean--unknown {
    --_fg: var(--bool-unknown-fg);
    --_ink: var(--bool-unknown-icon);
  }

  .c-boolean__icon {
    --icon-size: var(--_icon);

    flex: none;
    color: var(--_ink);
  }

  .c-boolean__label {
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
