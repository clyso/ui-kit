<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import type { OlHTMLAttributes } from 'vue';
  import type { StepItem } from '../../types/steps';
  import CIcon from '../CIcon/CIcon.vue';

  // Native attributes (`OlHTMLAttributes`) go to its `<ol>`.
  interface Props extends /* @vue-ignore */ OlHTMLAttributes {
    /** The steps, in order. */
    items: StepItem[];

    /**
     * How the current step stands: `error` when it failed and holds the
     * flow (a check that did not pass).
     */
    status?: 'process' | 'error';

    /**
     * Steps under each other: for a long or detailed flow, on any screen.
     * A row too narrow for its steps (under about 120 px each) stacks them
     * anyway.
     */
    vertical?: boolean;

    /**
     * Steps are buttons that go to themselves: back to one already done.
     * Mark the ones not reached yet `disabled`.
     */
    clickable?: boolean;

    /** Accessible name of the list: the flow it walks through. */
    ariaLabel?: string;

    /** Read after a done step's title. */
    doneLabel?: string;

    /** Read after the current step's title when it failed. */
    errorLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    status: 'process',
    vertical: false,
    clickable: false,
    ariaLabel: undefined,
    doneLabel: 'completed',
    errorLabel: 'failed',
  });

  /** The current step, from 0. The ones before it are done. */
  const current = defineModel<number>({ default: 0 });

  defineSlots<{
    /** Under a step's title in place of its description: a summary of what was chosen. */
    description?: (props: {
      step: StepItem;
      index: number;
      state: 'done' | 'current' | 'upcoming';
    }) => unknown;
  }>();

  function stateOf(index: number): 'done' | 'current' | 'upcoming' {
    if (index < current.value) {
      return 'done';
    }

    return index === current.value ? 'current' : 'upcoming';
  }

  function go(index: number): void {
    if (props.clickable && !props.items[index]?.disabled) {
      current.value = index;
    }
  }

  // ── Too narrow for a row: stack ──

  const MIN_STEP_WIDTH = 120;
  const root = ref<HTMLElement | null>(null);
  const width = ref(Infinity);
  let observer: ResizeObserver | undefined;

  onMounted(() => {
    if (!root.value) {
      return;
    }

    width.value = root.value.clientWidth || Infinity;

    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(([entry]) => {
        width.value = entry?.contentRect.width ?? Infinity;
      });
      observer.observe(root.value);
    }
  });

  onBeforeUnmount(() => observer?.disconnect());

  const stacked = computed(
    () =>
      props.vertical ||
      width.value / Math.max(1, props.items.length) < MIN_STEP_WIDTH,
  );
</script>

<template>
  <ol
    ref="root"
    class="c-steps"
    :class="{ 'c-steps--vertical': stacked }"
    :aria-label="ariaLabel"
  >
    <li
      v-for="(step, index) in items"
      :key="index"
      class="c-steps__step"
      :class="[
        `c-steps__step--${stateOf(index)}`,
        {
          'c-steps__step--error':
            stateOf(index) === 'current' && status === 'error',
        },
      ]"
      :aria-current="stateOf(index) === 'current' ? 'step' : undefined"
    >
      <component
        :is="clickable ? 'button' : 'div'"
        class="c-steps__inner"
        :type="clickable ? 'button' : undefined"
        :disabled="clickable && step.disabled ? true : undefined"
        @click="go(index)"
      >
        <span
          class="c-steps__marker"
          aria-hidden="true"
        >
          <CIcon
            v-if="stateOf(index) === 'done'"
            name="check"
          />
          <CIcon
            v-else-if="stateOf(index) === 'current' && status === 'error'"
            name="x"
          />
          <template v-else>{{ index + 1 }}</template>
        </span>
        <span class="c-steps__text">
          <span class="c-steps__title"
            >{{ step.title
            }}<span
              v-if="stateOf(index) === 'done'"
              class="c-visually-hidden"
              >, {{ doneLabel }}</span
            ><span
              v-else-if="stateOf(index) === 'current' && status === 'error'"
              class="c-visually-hidden"
              >, {{ errorLabel }}</span
            ></span
          >
          <span
            v-if="step.description || $slots.description"
            class="c-steps__description"
          >
            <slot
              name="description"
              :step="step"
              :index="index"
              :state="stateOf(index)"
              >{{ step.description }}</slot
            >
          </span>
        </span>
      </component>
    </li>
  </ol>
</template>

<style scoped>
  /* Equal columns, titles wrap; the line after a done step fills. A layer
     of its own: the markers rise over the connecting lines, never over
     what is outside the steps, such as a page's sticky bar. */
  .c-steps {
    isolation: isolate;
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    padding: 0;
    margin: 0;
    font-family: var(--font-sans);
    list-style: none;
  }

  .c-steps__step {
    position: relative;
    min-width: 0;
  }

  .c-steps__step:not(:last-child)::after {
    position: absolute;
    top: calc((var(--steps-marker-size) - var(--steps-line-w)) / 2);
    right: calc(-50% + var(--steps-marker-size) / 2 + var(--space-2));
    left: calc(50% + var(--steps-marker-size) / 2 + var(--space-2));
    height: var(--steps-line-w);
    content: '';
    background: var(--steps-line);
    border-radius: var(--radius-1);
  }

  .c-steps__step--done::after {
    background: var(--steps-done) !important;
  }

  .c-steps__inner {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    padding: 0 var(--space-2);
    margin: 0;
    font: inherit;
    text-align: center;
    color: inherit;
    background: none;
    border: 0;
    border-radius: var(--radius-sm);
  }

  button.c-steps__inner {
    cursor: pointer;
  }

  button.c-steps__inner:disabled {
    cursor: default;
  }

  button.c-steps__inner:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  button.c-steps__inner:not(:disabled):hover .c-steps__title {
    color: var(--steps-hover-fg);
  }

  .c-steps__marker {
    --icon-size: var(--ico-sm);
    --icon-stroke: 2.25;

    position: relative;
    z-index: 1;
    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    width: var(--steps-marker-size);
    height: var(--steps-marker-size);
    font-size: var(--fs-xs);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--steps-marker-fg);
    background: var(--steps-marker-bg);
    border: var(--steps-marker-frame);
    border-radius: 50%;
  }

  .c-steps__step--done .c-steps__marker {
    color: var(--steps-done-fg);
    background: var(--steps-done);
    border-color: var(--steps-done);
  }

  .c-steps__step--current .c-steps__marker {
    color: var(--steps-current-fg);
    border: var(--steps-current-frame);
  }

  .c-steps__step--error .c-steps__marker {
    color: var(--steps-error);
    border-color: var(--steps-error);
  }

  .c-steps__text {
    display: flex;
    flex-direction: column;
    gap: var(--steps-text-gap);
    min-width: 0;
  }

  .c-steps__title {
    font-size: var(--d-text-base);
    font-weight: 500;
    line-height: 1.35;
    overflow-wrap: anywhere;
    text-wrap: balance;
    color: var(--steps-title-fg);
    transition: color 120ms;
  }

  .c-steps__step--done .c-steps__title {
    color: var(--steps-title-on-fg);
  }

  .c-steps__step--current .c-steps__title {
    font-weight: var(--steps-current-weight, 600);
    color: var(--steps-current-title-fg, var(--steps-title-on-fg));
  }

  .c-steps__step--error .c-steps__title {
    color: var(--steps-error);
  }

  .c-steps__description {
    font-size: var(--d-text-sm);
    line-height: 1.4;
    text-wrap: pretty;
    color: var(--steps-text-fg);
  }

  .c-steps__inner:disabled .c-steps__title {
    color: var(--steps-title-fg);
  }

  /* Vertical: the marker column on the left, the line runs down. */
  .c-steps--vertical {
    grid-auto-columns: auto;
    grid-auto-flow: row;
  }

  .c-steps--vertical .c-steps__inner {
    flex-direction: row;
    align-items: flex-start;
    padding: 0 0 var(--space-6);
    text-align: left;
  }

  .c-steps--vertical .c-steps__step:last-child .c-steps__inner {
    padding-bottom: 0;
  }

  .c-steps--vertical .c-steps__step:not(:last-child)::after {
    top: calc(var(--steps-marker-size) + var(--steps-line-gap-y));
    right: auto;
    bottom: var(--steps-line-gap-y);
    left: calc((var(--steps-marker-size) - var(--steps-line-w)) / 2);
    width: var(--steps-line-w);
    height: auto;
  }

  .c-steps--vertical .c-steps__text {
    padding-top: var(--space-1);
  }

  .c-steps--vertical .c-steps__title {
    text-wrap: pretty;
  }
</style>
