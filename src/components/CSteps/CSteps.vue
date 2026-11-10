<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import type { StepItem } from '../../types/steps';
  import CIcon from '../CIcon/CIcon.vue';

  interface Props {
    /** The steps, in order. */
    steps: StepItem[];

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
    label?: string;

    /** Read after a done step's title. */
    doneLabel?: string;

    /** Read after the current step's title when it failed. */
    errorLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    status: 'process',
    vertical: false,
    clickable: false,
    label: undefined,
    doneLabel: 'completed',
    errorLabel: 'failed',
  });

  /** The current step, from 0. The ones before it are done. */
  const current = defineModel<number>('current', { default: 0 });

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
    if (props.clickable && !props.steps[index]?.disabled) {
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
      width.value / Math.max(1, props.steps.length) < MIN_STEP_WIDTH,
  );
</script>

<template>
  <ol
    ref="root"
    class="c-steps"
    :class="{ 'c-steps--vertical': stacked }"
    :aria-label="label"
  >
    <li
      v-for="(step, index) in steps"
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
              class="c-steps__hidden"
              >, {{ doneLabel }}</span
            ><span
              v-else-if="stateOf(index) === 'current' && status === 'error'"
              class="c-steps__hidden"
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
  /* Equal columns, titles wrap; the line after a done step fills. */
  .c-steps {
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
    top: 13px;
    right: calc(-50% + 22px);
    left: calc(50% + 22px);
    height: 2px;
    content: '';
    background: var(--steps-line);
    border-radius: 1px;
  }

  .c-steps__step--done::after {
    background: var(--steps-done) !important;
  }

  .c-steps__inner {
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    padding: 0 8px;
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
    outline: none;
    box-shadow: var(--ring-out);
  }

  button.c-steps__inner:not(:disabled):hover .c-steps__title {
    color: var(--steps-hover-fg);
  }

  .c-steps__marker {
    --icon-size: 14px;
    --icon-stroke: 2.25;

    position: relative;
    z-index: 1;
    display: grid;
    flex: none;
    place-items: center;
    box-sizing: border-box;
    width: 28px;
    height: 28px;
    font-size: var(--fs-xs);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--steps-marker-fg, var(--fg-2));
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

  .c-steps__hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .c-steps__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .c-steps__title {
    font-size: var(--fs-sm);
    font-weight: 500;
    line-height: 1.35;
    overflow-wrap: anywhere;
    text-wrap: balance;
    color: var(--steps-title-fg, var(--fg-2));
    transition: color 120ms;
  }

  .c-steps__step--done .c-steps__title {
    color: var(--steps-title-on-fg, var(--fg-1));
  }

  .c-steps__step--current .c-steps__title {
    font-weight: var(--steps-current-weight, 600);
    color: var(--steps-current-title-fg, var(--steps-title-on-fg, var(--fg-1)));
  }

  .c-steps__step--error .c-steps__title {
    color: var(--steps-error);
  }

  .c-steps__description {
    font-size: var(--fs-xs);
    line-height: 1.4;
    text-wrap: pretty;
    color: var(--steps-text-fg, var(--fg-3));
  }

  .c-steps__inner:disabled .c-steps__title {
    color: var(--steps-title-fg, var(--fg-2));
  }

  /* Vertical: the marker column on the left, the line runs down. */
  .c-steps--vertical {
    grid-auto-columns: auto;
    grid-auto-flow: row;
  }

  .c-steps--vertical .c-steps__inner {
    flex-direction: row;
    align-items: flex-start;
    padding: 0 0 24px;
    text-align: left;
  }

  .c-steps--vertical .c-steps__step:last-child .c-steps__inner {
    padding-bottom: 0;
  }

  .c-steps--vertical .c-steps__step:not(:last-child)::after {
    top: 34px;
    right: auto;
    bottom: 6px;
    left: 13px;
    width: 2px;
    height: auto;
  }

  .c-steps--vertical .c-steps__text {
    padding-top: 4px;
  }

  .c-steps--vertical .c-steps__title {
    text-wrap: pretty;
  }
</style>
