<script setup lang="ts">
  import { computed } from 'vue';

  const props = defineProps<{
    /** Plain text; `backticks` become inline code. */
    text: string;
  }>();

  const parts = computed(() => props.text.split(/(`[^`]+`)/).filter(Boolean));
</script>

<template>
  <span>
    <template
      v-for="(part, index) in parts"
      :key="index"
    >
      <code
        v-if="part.startsWith('`')"
        class="dev-text__code"
        >{{ part.slice(1, -1) }}</code
      >
      <template v-else>{{ part }}</template>
    </template>
  </span>
</template>

<style scoped>
  .dev-text__code {
    padding: 1px 4px;
    font-family: var(--font-mono);
    font-size: 0.92em;
    color: var(--fg-1);
    background: var(--bg-deep);
    overflow-wrap: anywhere;
    border-radius: var(--radius-sm);
  }
</style>
