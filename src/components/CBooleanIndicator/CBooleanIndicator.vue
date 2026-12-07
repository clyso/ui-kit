<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type {
    BooleanIndicatorSize,
    BooleanLabels,
  } from '../../types/boolean';
  import CIcon from '../CIcon/CIcon.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** Yes, no, or `null` when it is not known (not loaded, does not apply). */
    value: boolean | null;

    /**
     * The words, for what the value means: `{ yes: 'On', no: 'Off' }`. The
     * word is always shown: the icon and the colour only reinforce it.
     */
    labels?: Partial<BooleanLabels>;

    /** `sm` in a table row or a dense list, `md` beside body text. */
    size?: BooleanIndicatorSize;
  }

  const props = withDefaults(defineProps<Props>(), {
    labels: () => ({}),
    size: 'md',
  });

  const DEFAULT_LABELS: BooleanLabels = {
    yes: 'Yes',
    no: 'No',
    unknown: 'Unknown',
  };

  // `undefined` from a record with the field missing reads as unknown.
  const state = computed(() =>
    props.value === true ? 'yes' : props.value === false ? 'no' : 'unknown',
  );

  const text = computed(
    () => props.labels[state.value] ?? DEFAULT_LABELS[state.value],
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
