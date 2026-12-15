<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import type { Color } from '../../types/color';

  // Native attributes (`HTMLAttributes`) go to its root `<span>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'color'> {
    /** The number to show. When it is not set, or is 0 without `showZero`, the badge is hidden. */
    value?: number;

    /** The largest number shown in full. A bigger count shows as this number with a plus, such as `99+`. */
    max?: number;

    /** Shows a dot instead of a number, to say that something has changed. */
    dot?: boolean;

    /**
     * The colour, chosen by meaning. The default, `error`, is for something
     * that needs attention. Use `neutral` for a count that is not urgent,
     * such as the number of selected items.
     */
    color?: Color;

    /** Shows the badge when the count is 0, for a count where zero is worth showing. */
    showZero?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    value: undefined,
    max: 99,
    dot: false,
    color: 'error',
    showZero: false,
  });

  // The badge is hidden from screen readers: it is small and easy to miss,
  // so the anchor's own label must say the same thing ("Alerts, 3 new").
  defineSlots<{
    /**
     * The element the badge sits on: a button, an icon button or a menu
     * item. It needs a visible border or fill. When the slot is empty, the
     * badge stands in the line of text, for example next to a name.
     */
    default?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const isInline = (): boolean => !hasContent(slots.default?.());

  const shows = computed(
    () =>
      props.dot ||
      (Number.isFinite(props.value) && (props.value !== 0 || props.showZero)),
  );

  const text = computed(() =>
    props.value !== undefined && props.value > props.max
      ? `${props.max}+`
      : String(props.value ?? ''),
  );
</script>

<template>
  <span
    class="c-badge"
    :class="{ 'c-badge--inline': isInline() }"
  >
    <slot></slot>
    <span
      v-if="shows"
      class="c-badge__mark"
      :class="[`c-badge__mark--${color}`, { 'c-badge__mark--dot': dot }]"
      aria-hidden="true"
      >{{ dot ? '' : text }}</span
    >
  </span>
</template>

<style scoped>
  /* A layer of its own: the mark rises over the anchor it is pinned to,
     never over what is outside the badge, such as a sticky bar. */
  .c-badge {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    vertical-align: middle;
  }

  /* Solid fills, not the tag's tints: 10 px type on a coloured anchor needs
     the contrast. A ring in the page colour cuts it from the anchor. */
  .c-badge__mark {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 2;
    display: inline-flex;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    min-width: var(--d-badge-size);
    height: var(--d-badge-size);
    padding: 0 var(--badge-px);
    font-family: var(--font-sans);
    font-size: var(--d-tag-fs);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    color: var(--_fg, var(--badge-fg, #ffffff));
    pointer-events: none;
    background: var(--_bg);
    border: var(--bw-base) solid var(--badge-ring);
    border-radius: var(--radius-pill);
    transform: translate(40%, -40%);
  }

  .c-badge__mark--dot {
    width: calc(var(--d-badge-size) / 2);
    min-width: 0;
    height: calc(var(--d-badge-size) / 2);
    padding: 0;
    transform: translate(30%, -30%);
  }

  /* Standing in the line: no anchor to cut it from, so no ring and no shift. */
  .c-badge--inline .c-badge__mark {
    position: static;
    border: none;
    transform: none;
  }

  .c-badge--inline .c-badge__mark--dot {
    width: var(--badge-dot-inline);
    height: var(--badge-dot-inline);
  }

  .c-badge__mark--success {
    --_bg: var(--badge-success-bg);
  }

  .c-badge__mark--info {
    --_bg: var(--badge-info-bg);
  }

  .c-badge__mark--warning {
    --_bg: var(--badge-warning-bg);
  }

  .c-badge__mark--error {
    --_bg: var(--badge-error-bg);
  }

  .c-badge__mark--neutral {
    --_bg: var(--badge-neutral-bg);
  }

  .c-badge__mark--primary {
    --_bg: var(--badge-primary-bg);
    --_fg: var(--badge-primary-fg);
  }
</style>
