<script setup lang="ts">
  import { computed } from 'vue';
  import { ART } from './art';

  const props = defineProps<{ name: string }>();

  const markup = computed(() => ART[props.name] ?? '');
</script>

<template>
  <!-- The drawings are this app's own strings, never user input. -->
  <!-- eslint-disable vue/no-v-html -->
  <svg
    class="ov-art"
    viewBox="0 0 160 96"
    aria-hidden="true"
    focusable="false"
    v-html="markup"
  ></svg>
  <!-- eslint-enable vue/no-v-html -->
</template>

<style scoped>
  .ov-art {
    display: block;
    width: 100%;
    height: auto;
  }

  .ov-art :deep(.b) {
    fill: var(--card-bg);
    stroke: var(--input-border);
    stroke-width: 1;
  }

  .ov-art :deep(.f) {
    fill: var(--track-bg);
  }

  .ov-art :deep(.shadow) {
    fill: var(--scrim);
    opacity: 0.12;
    transform: translateY(3px);
    filter: blur(3px);
  }

  .ov-art :deep(.t) {
    fill: var(--fg-disabled);
  }

  .ov-art :deep(.t-on-f) {
    fill: var(--fg-3);
    opacity: 0.6;
  }

  .ov-art :deep(.tsm) {
    fill: var(--fg-disabled);
    opacity: 0.6;
  }

  .ov-art :deep(.t1) {
    fill: var(--fg-3);
  }

  .ov-art :deep(.p) {
    fill: var(--primary);
  }

  .ov-art :deep(.on) {
    fill: var(--on-primary);
  }

  .ov-art :deep(.on-soft) {
    fill: var(--on-primary);
    opacity: 0.5;
  }

  .ov-art :deep(.knob) {
    fill: var(--card-bg);
  }

  .ov-art :deep(.hl) {
    fill: var(--row-selected);
  }

  .ov-art :deep(.d) {
    fill: var(--card-bg);
    stroke: var(--input-border);
    stroke-dasharray: 5 4;
  }

  .ov-art :deep(.sep) {
    fill: none;
    stroke: var(--input-border);
  }

  .ov-art :deep(:is(.ln, .ln-sm, .po, .on-ln)) {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .ov-art :deep(.ln) {
    stroke: var(--fg-3);
    stroke-width: 1.75;
  }

  .ov-art :deep(.ln-sm) {
    stroke: var(--fg-3);
    stroke-width: 1.25;
  }

  .ov-art :deep(.po) {
    stroke: var(--primary);
    stroke-width: 2;
  }

  .ov-art :deep(.po-ring) {
    stroke: var(--primary);
    stroke-width: 2;
  }

  .ov-art :deep(.on-ln) {
    stroke: var(--on-primary);
    stroke-width: 2;
  }

  /* Status, as the kit paints it: a tint for the ground, the ink on it. */
  .ov-art :deep(.ok) {
    fill: var(--success);
  }

  .ov-art :deep(.warnf) {
    fill: var(--warning);
  }

  .ov-art :deep(.err) {
    fill: var(--error);
  }

  .ov-art :deep(.inf) {
    fill: var(--info);
  }

  .ov-art :deep(.st-ok) {
    fill: var(--success-tint);
  }

  .ov-art :deep(.st-warn) {
    fill: var(--warning-tint);
  }

  .ov-art :deep(.st-err) {
    fill: var(--error-tint);
  }

  .ov-art :deep(.st-info) {
    fill: var(--info-tint);
  }

  .ov-art :deep(.sk-ok) {
    fill: var(--success-ink);
  }

  .ov-art :deep(.sk-err) {
    fill: var(--error-ink);
  }

  .ov-art
    :deep(
      :is(
        .sk-ok-ln,
        .ln-info,
        .ln-code,
        .s1l,
        .s2l,
        .g1l,
        .trk,
        .arcp,
        .tick,
        .grid,
        .sep-2
      )
    ) {
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .ov-art :deep(.sk-ok-ln) {
    stroke: var(--success-ink);
    stroke-width: 2.5;
  }

  .ov-art :deep(.ln-info) {
    stroke: var(--info-ink);
    stroke-width: 1.5;
  }

  .ov-art :deep(.sep-2) {
    stroke: var(--input-border);
    stroke-width: 2;
    stroke-dasharray: 3 4;
  }

  .ov-art :deep(.danger-o) {
    stroke: var(--error);
  }

  .ov-art :deep(.faded) {
    opacity: 0.5;
  }

  /* Hides a panel's border where its arrow leaves it. */
  .ov-art :deep(.cover) {
    stroke: var(--card-bg);
    stroke-width: 2;
  }

  .ov-art :deep(.scrim) {
    fill: var(--scrim);
    opacity: 0.35;
  }

  .ov-art :deep(.mk) {
    fill: var(--highlight);
  }

  .ov-art :deep(.sk) {
    fill: var(--skeleton-bg);
  }

  .ov-art :deep(.txs) {
    font-family: var(--font-mono);
    font-size: 11px;
    fill: var(--fg-1);
  }

  .ov-art :deep(.txs-on) {
    fill: var(--on-primary);
  }

  .ov-art :deep(.txs-mute) {
    fill: var(--fg-3);
  }

  /* Code, a terminal, a log: the code ground and its syntax colours. */
  .ov-art :deep(.code) {
    fill: var(--code-bg);
    stroke: var(--code-border);
  }

  .ov-art :deep(.ln-code) {
    stroke: var(--code-fg);
    stroke-width: 1.5;
  }

  .ov-art :deep(.ct) {
    fill: var(--code-fg);
    opacity: 0.5;
  }

  .ov-art :deep(.ck) {
    fill: var(--code-keyword);
  }

  .ov-art :deep(.cs) {
    fill: var(--code-string);
  }

  .ov-art :deep(.cc) {
    fill: var(--code-comment);
  }

  .ov-art :deep(.add) {
    fill: var(--code-diff-add-bg);
  }

  .ov-art :deep(.del) {
    fill: var(--code-diff-del-bg);
  }

  /* Charts: the kit's series colours, thin lines, a recessive grid. */
  .ov-art :deep(.s1) {
    fill: var(--chart-series-1);
  }

  .ov-art :deep(.s2) {
    fill: var(--chart-series-2);
  }

  .ov-art :deep(.s3) {
    fill: var(--chart-series-3);
  }

  .ov-art :deep(.s1l) {
    stroke: var(--chart-series-1);
    stroke-width: 2;
  }

  .ov-art :deep(.s2l) {
    stroke: var(--chart-series-2);
    stroke-width: 2;
  }

  .ov-art :deep(.s1a) {
    fill: var(--chart-series-1);
    opacity: 0.14;
  }

  /* A trend that is going well, as a sparkline draws it. */
  .ov-art :deep(.g1) {
    fill: var(--spark-good);
  }

  .ov-art :deep(.g1l) {
    stroke: var(--spark-good);
    stroke-width: 2;
  }

  .ov-art :deep(.g1a) {
    fill: var(--spark-good);
    opacity: 0.14;
  }

  .ov-art :deep(.ring) {
    stroke: var(--card-bg);
    stroke-width: 2;
  }

  .ov-art :deep(.grid) {
    stroke: var(--line);
  }

  .ov-art :deep(.trk) {
    stroke: var(--track-bg);
    stroke-width: 10;
  }

  .ov-art :deep(.arcp) {
    stroke: var(--gauge-value);
    stroke-width: 10;
  }

  .ov-art :deep(.thin) {
    stroke-width: 4;
  }

  .ov-art :deep(.arcp.thin) {
    stroke: var(--primary);
  }

  .ov-art :deep(.tick) {
    stroke: var(--fg-1);
    stroke-width: 2;
  }

  .ov-art :deep(.hm) {
    fill: var(--heat-l3);
  }

  .ov-art :deep(.hm0) {
    fill: var(--track-bg);
  }

  .ov-art :deep(.hm1) {
    opacity: 0.3;
  }

  .ov-art :deep(.hm2) {
    opacity: 0.5;
  }

  .ov-art :deep(.hm3) {
    opacity: 0.75;
  }

  /* High contrast has no greys to fill with: a sunken part is an outline. */
  [data-theme='hc']
    .ov-art
    :deep(:is(.f, .sk, .st-ok, .st-warn, .st-err, .st-info)) {
    fill: none;
    stroke: var(--fg-1);
    stroke-width: 1;
  }

  [data-theme='hc'] .ov-art :deep(.knob) {
    stroke: var(--fg-1);
  }

  .ov-art :deep(.tx) {
    font-family: var(--font-mono);
    font-size: 17px;
    fill: var(--fg-1);
  }
</style>
