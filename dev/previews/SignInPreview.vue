<script setup lang="ts">
  import type { Component } from 'vue';
  import SignInBasic from '../demos/live/SignInBasic.vue';
  import SignInBranded from '../demos/live/SignInBranded.vue';
  import SignInError from '../demos/live/SignInError.vue';
  import SignInLoading from '../demos/live/SignInLoading.vue';
  import SignInSso from '../demos/live/SignInSso.vue';

  const params = new URLSearchParams(window.location.search);

  // Each frame of the page shows one example, named in its address.
  const EXAMPLES: Record<string, Component> = {
    basic: SignInBasic,
    branded: SignInBranded,
    sso: SignInSso,
    error: SignInError,
    loading: SignInLoading,
  };

  const example = EXAMPLES[params.get('example') ?? ''] ?? EXAMPLES.basic;

  // A desktop frame fills the card, which is narrower than 768 on a laptop:
  // it lowers the breakpoint so it still shows the desktop layout it
  // describes. The playground's own `breakpoint` wins.
  const frameBreakpoint = Number(params.get('breakpoint')) || undefined;

  // The playground's props reach the example's page, over its own.
  // Only the changed ones travel, so a prop cleared there (a title) is
  // cleared here too rather than left at the example's value.
  const played = {
    ...(frameBreakpoint ? { breakpoint: frameBreakpoint } : {}),
    ...(params.has('props')
      ? {
          title: undefined,
          description: undefined,
          ...(JSON.parse(params.get('props') ?? '{}') as Record<
            string,
            unknown
          >),
        }
      : {}),
  };
</script>

<template>
  <component
    :is="example"
    v-bind="played"
  />
</template>
