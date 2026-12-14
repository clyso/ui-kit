<script setup lang="ts">
  import type { Component } from 'vue';
  import CoverBasic from '../demos/live/CoverBasic.vue';
  import CoverBranded from '../demos/live/CoverBranded.vue';
  import CoverFirstRun from '../demos/live/CoverFirstRun.vue';

  const params = new URLSearchParams(window.location.search);

  // Each frame of the page shows one example, named in its address.
  const EXAMPLES: Record<string, Component> = {
    basic: CoverBasic,
    branded: CoverBranded,
    'first-run': CoverFirstRun,
  };

  const example = EXAMPLES[params.get('example') ?? ''] ?? EXAMPLES.basic;

  // A desktop frame fills the card, which is narrower than 768 on a laptop:
  // it lowers the breakpoint so it still shows the desktop layout it
  // describes. The playground's own `breakpoint` wins.
  const frameBreakpoint = Number(params.get('breakpoint')) || undefined;

  // The playground's props reach the example's page, over its own.
  const played = {
    ...(frameBreakpoint ? { breakpoint: frameBreakpoint } : {}),
    ...(JSON.parse(params.get('props') ?? '{}') as Record<string, unknown>),
  };
</script>

<template>
  <component
    :is="example"
    v-bind="played"
  />
</template>
