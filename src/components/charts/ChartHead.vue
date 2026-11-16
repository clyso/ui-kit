<script setup lang="ts">
  // A chart's header: its label (with the unit) and, for two series or
  // more, the legend. The headline number belongs in a stat card above.
  defineProps<{ title?: string; legend?: string[] }>();
</script>

<template>
  <div
    v-if="title || (legend && legend.length > 1)"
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
      <span
        v-for="(name, index) in legend"
        :key="name + index"
        class="c-chart-head__item"
      >
        <span
          class="c-chart-key"
          :class="`c-chart-key--s${index + 1}`"
          aria-hidden="true"
        ></span>
        {{ name }}
      </span>
    </span>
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
    font-size: var(--fs-2xs);
    color: var(--chart-legend-fg);
  }

  .c-chart-head__item {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
</style>

<style>
  /* The series key: a short line in the series' colour, dashed where the
     series is (series 3 in high contrast). Also used in the readouts. */
  .c-chart-key {
    display: inline-block;
    flex: none;
    width: 14px;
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

  /* Forced colours would make every key the same line: they keep the
     series' colours. */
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
  }
</style>
