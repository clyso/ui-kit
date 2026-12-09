<script setup lang="ts">
  // A chart's header: its label (with the unit) and, for two series or
  // more, the legend. With `toggle` each legend entry is a button that
  // hides or shows its series. The headline number belongs in a stat card
  // above.
  defineProps<{
    title?: string;
    legend?: string[];
    toggle?: boolean;
    hidden?: string[];
  }>();

  defineEmits<{ toggle: [name: string] }>();

  defineSlots<{
    /** At the end of the header, after the legend: a chart's own button. */
    extra?: () => unknown;
  }>();
</script>

<template>
  <div
    v-if="title || (legend && legend.length > 1) || $slots.extra"
    class="c-chart-head"
  >
    <span
      v-if="title"
      class="c-chart-head__label"
      >{{ title }}</span
    >
    <span
      v-if="legend && legend.length > 1"
      class="c-chart-head__legend"
    >
      <component
        :is="toggle ? 'button' : 'span'"
        v-for="(name, index) in legend"
        :key="name + index"
        class="c-chart-head__item"
        :class="{
          'c-chart-head__item--toggle': toggle,
          'c-chart-head__item--off': hidden?.includes(name),
        }"
        :type="toggle ? 'button' : undefined"
        :aria-pressed="toggle ? !hidden?.includes(name) : undefined"
        @click="toggle && $emit('toggle', name)"
      >
        <span
          class="c-chart-key"
          :class="`c-chart-key--s${index + 1}`"
          aria-hidden="true"
        ></span>
        {{ name }}
      </component>
    </span>
    <slot name="extra"></slot>
  </div>
</template>

<style scoped>
  .c-chart-head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--chart-head-gap);
  }

  /* A long title wraps rather than losing its end on a phone. */
  .c-chart-head__label {
    min-width: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 700;
    overflow-wrap: anywhere;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--chart-label-fg);
  }

  .c-chart-head__legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    color: var(--chart-legend-fg);
  }

  .c-chart-head__item {
    display: inline-flex;
    gap: var(--chart-key-gap);
    align-items: center;
  }

  /* A legend entry that hides its series: a plain button, the text as is. */
  .c-chart-head__item--toggle {
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    background: none;
    border: none;
    border-radius: var(--radius-sm);
  }

  .c-chart-head__item--toggle:focus-visible {
    outline: var(--focus-ring-width) solid var(--focus-ring-color);
    outline-offset: var(--focus-ring-offset);
  }

  .c-chart-head__item--off {
    opacity: var(--chart-legend-off-opacity);
  }
</style>

<style>
  /* The series key: a short line in the series' colour, dashed where the
     series is (series 3 in high contrast). Also used in the readouts. */
  .c-chart-key {
    display: inline-block;
    flex: none;
    width: var(--chart-key-len);
    height: 0;
    border-top: var(--chart-key-w) solid var(--chart-series-1);
  }

  .c-chart-key--s2 {
    border-top-color: var(--chart-series-2);
  }

  .c-chart-key--s3 {
    border-top-style: var(--chart-s3-key-style);
    border-top-color: var(--chart-series-3);
  }

  .c-chart-key--s4 {
    border-top-style: var(--chart-s4-key-style);
    border-top-color: var(--chart-series-4);
  }

  .c-chart-key--s5 {
    border-top-style: var(--chart-s5-key-style);
    border-top-color: var(--chart-series-5);
  }

  /* Forced colours would make every key the same line: they keep the
     series' colours, and series 4 and 5 a colour and dash of their own. */
  @media (forced-colors: active) {
    .c-chart-key {
      border-top-color: CanvasText;
    }

    .c-chart-key--s2 {
      border-top-style: dashed;
      border-top-color: Highlight;
    }

    .c-chart-key--s3 {
      border-top-style: dotted;
      border-top-color: LinkText;
    }

    .c-chart-key--s4 {
      border-top-style: dashed;
      border-top-color: CanvasText;
    }

    .c-chart-key--s5 {
      border-top-style: solid;
      border-top-color: Highlight;
    }
  }
</style>
