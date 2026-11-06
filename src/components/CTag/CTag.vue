<script setup lang="ts">
  import type { IconName } from '../../icons/registry';
  import type { StatusType } from '../../types/tag';
  import CIcon from '../CIcon/CIcon.vue';

  interface Props {
    /**
     * What the tag says about its thing. `neutral` for a state with no
     * urgency (paused, draft); `brand` marks what is Clyso's own and is
     * never a status.
     */
    type?: StatusType;

    /** A status dot before the text. The dot and the word carry the state; the colour reinforces it. */
    dot?: boolean;

    /** An icon before the text, in place of the dot. */
    icon?: IconName;

    /** The dot pulses slowly: something really connected and live. */
    live?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'neutral',
    dot: false,
    icon: undefined,
    live: false,
  });

  // A tag is never clickable: one that filters or navigates is a button.
  defineSlots<{
    /** The label: one or two words. */
    default?: () => unknown;
  }>();
</script>

<template>
  <span
    class="c-tag"
    :class="`c-tag--${props.type}`"
  >
    <CIcon
      v-if="icon"
      class="c-tag__icon"
      :name="icon"
    />
    <span
      v-else-if="dot || live"
      class="c-tag__dot"
      :class="{ 'c-tag__dot--live': live }"
      aria-hidden="true"
    ></span>
    <span class="c-tag__label"><slot></slot></span>
  </span>
</template>

<style scoped>
  /* Each type reads the palette in place, so it follows whatever theme
     scope the tag sits in; HC overrides come in through --tag-* tokens. */
  .c-tag {
    --icon-size: var(--d-tag-fs);
    --icon-stroke: 1.5;

    display: inline-flex;
    flex: none;
    box-sizing: border-box;
    gap: var(--tag-gap);
    align-items: center;
    max-width: 100%;
    padding: var(--d-tag-py) var(--tag-px);
    font-family: var(--font-sans);
    font-size: var(--d-tag-fs);
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: var(--tag-tracking);
    text-transform: uppercase;
    white-space: nowrap;
    vertical-align: middle;
    color: var(--_fg);
    background: var(--_bg);
    border: var(--tag-border-width, 0) var(--_border-style, solid)
      var(--_border, transparent);
    border-radius: var(--radius-pill);
  }

  .c-tag--success {
    --_bg: var(--tag-success-bg, var(--success-tint));
    --_fg: var(--tag-success-fg, var(--success-ink));
    --_dot: var(--tag-success-dot, var(--success));
    --_border: var(--tag-success-border);
  }

  .c-tag--info {
    --_bg: var(--tag-info-bg, var(--info-tint));
    --_fg: var(--tag-info-fg, var(--info-ink));
    --_dot: var(--tag-info-dot, var(--info));
    --_border: var(--tag-info-border);
  }

  .c-tag--warning {
    --_bg: var(--tag-warning-bg, var(--warning-tint));
    --_fg: var(--tag-warning-fg, var(--warning-ink));
    --_dot: var(--tag-warning-dot, var(--warning));
    --_border: var(--tag-warning-border);
  }

  .c-tag--error {
    --_bg: var(--tag-error-bg, var(--error-tint));
    --_fg: var(--tag-error-fg, var(--error-ink));
    --_dot: var(--tag-error-dot, var(--error));
    --_border: var(--tag-error-border);
  }

  .c-tag--neutral {
    --_bg: var(--tag-neutral-bg, var(--bg-deep));
    --_fg: var(--tag-neutral-fg, var(--fg-2));
    --_dot: var(--tag-neutral-dot, var(--fg-3));
    --_border: var(--tag-neutral-border);
    --_border-style: var(--tag-neutral-border-style, solid);
  }

  /* Green and blue already mean success and info, so ownership takes the
     accent instead. */
  .c-tag--brand {
    --_bg: var(
      --tag-brand-bg,
      color-mix(in oklab, var(--primary) 16%, transparent)
    );
    --_fg: var(--tag-brand-fg, var(--fg-1));
    --_dot: var(--_fg);
    --_border: var(--tag-brand-border);
  }

  .c-tag__icon {
    flex: none;
  }

  .c-tag__label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .c-tag__dot {
    flex: none;
    width: var(--tag-dot);
    height: var(--tag-dot);
    background: var(--_dot);
    border-radius: 50%;
  }

  /* A slow, faint pulse says "alive" without pulling the eye. */
  .c-tag__dot--live {
    animation: c-tag-live 3s ease-in-out infinite;
  }

  @keyframes c-tag-live {
    0%,
    100% {
      opacity: 0.7;
      box-shadow: 0 0 0 0 color-mix(in oklab, var(--_dot) 35%, transparent);
    }

    50% {
      opacity: 1;
      box-shadow: 0 0 0 3px color-mix(in oklab, var(--_dot) 35%, transparent);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-tag__dot--live {
      animation: none;
      opacity: 1;
    }
  }
</style>
