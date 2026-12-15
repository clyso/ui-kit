<script setup lang="ts">
  import { computed } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import CIcon from '../CIcon/CIcon.vue';

  // One picked value in a field: the multiple select's, the tree select's
  // and the tag input's token. Not CTag: a tag labels a state and is never
  // pressed; a token is a value, removed with its ×.
  const props = withDefaults(
    defineProps<{
      /** The keyboard's cursor is on it: Backspace or Delete takes it. */
      cursor?: boolean;
      /** A × that takes it out; off while the field is locked. */
      removable?: boolean;
      /**
       * The ×'s accessible name: "Remove Lisbon". Left out, the locale's
       * ("Remove" in English).
       */
      removeLabel?: string;
      /** In a disabled field: a ground that parts from the field's grey. */
      disabled?: boolean;
      /** May shrink, its text cut short: a field kept to one line. */
      shrink?: boolean;
    }>(),
    {
      cursor: false,
      removable: true,
      removeLabel: undefined,
      disabled: false,
      shrink: false,
    },
  );

  defineEmits<{ remove: [] }>();

  const locale = useLocale();
  const removeName = computed(
    () => props.removeLabel ?? locale.value.common.remove,
  );

  defineSlots<{
    /** The value's text. */
    default?: () => unknown;
  }>();
</script>

<template>
  <span
    class="c-token"
    :class="{
      'c-token--cursor': cursor,
      'c-token--disabled': disabled,
      'c-token--shrink': shrink,
    }"
  >
    <span class="c-token__text"><slot></slot></span>
    <button
      v-if="removable"
      type="button"
      class="c-token__remove"
      tabindex="-1"
      :aria-label="removeName"
      @click="$emit('remove')"
    >
      <CIcon name="x" />
    </button>
  </span>
</template>

<style scoped>
  .c-token {
    --icon-size: var(--select-token-icon);

    display: inline-flex;
    box-sizing: border-box;
    flex: none;
    gap: var(--space-1);
    align-items: center;
    max-width: 100%;
    height: var(--select-token-h);
    padding: 0 var(--select-token-px);
    font-size: var(--d-tag-fs);
    line-height: 1;
    color: var(--select-token-fg);
    cursor: default;
    background: var(--select-token-bg);
    border-radius: var(--radius-sm);
    box-shadow: var(--select-token-shadow);
  }

  .c-token--shrink {
    flex-shrink: 1;
    min-width: 0;
  }

  /* The tags of a disabled field stay apart from its grey ground. */
  .c-token--disabled {
    background: var(--select-token-bg-disabled);
  }

  /* The keyboard's cursor on a token, for Backspace or Delete. */
  .c-token--cursor {
    box-shadow: var(--ring-in);
  }

  .c-token__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-token__remove {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    padding: 0;
    color: inherit;
    cursor: pointer;
    background: none;
    border: none;
    opacity: 0.7;
    transition:
      opacity 120ms,
      transform 120ms;
  }

  /* The press area: as wide as a target must be, as tall as a row of
     tokens and half the gaps around it, so it meets no other token's. */
  .c-token__remove::before {
    position: absolute;
    inset: calc(
        (
            var(--select-token-icon) - var(--select-token-h) -
              var(--select-token-gap)
          ) /
          2
      )
      calc((var(--select-token-icon) - var(--target-min)) / 2);
    content: '';
  }

  .c-token__remove:hover {
    opacity: 1;
  }

  .c-token__remove:active {
    transform: scale(0.88);
  }

  /* Forced colours drop the ring's shadow: the cursor is an outline. */
  @media (forced-colors: active) {
    .c-token--cursor {
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }
  }
</style>
