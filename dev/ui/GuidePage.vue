<script setup lang="ts">
  import { computed } from 'vue';
  import { GUIDES } from '../guides';

  const props = defineProps<{ slug: string }>();

  const guide = computed(() => GUIDES.find((item) => item.slug === props.slug));
</script>

<template>
  <!-- The guides are this repository's own markdown, never user input. -->
  <article
    v-if="guide"
    class="guide"
    v-html="guide.html"
  ></article>
</template>

<style scoped>
  .guide {
    max-width: 76ch;
    font-size: var(--fs-base);
    line-height: 1.65;
    color: var(--fg-2);
    overflow-wrap: break-word;
  }

  .guide :deep(h1) {
    margin: 0 0 var(--space-4);
    font-size: var(--fs-h2);
    color: var(--fg-1);
  }

  .guide :deep(h2) {
    margin: var(--space-8) 0 var(--space-3);
    font-size: var(--fs-h4);
    color: var(--fg-1);
  }

  .guide :deep(p),
  .guide :deep(ul),
  .guide :deep(ol) {
    margin: 0 0 var(--space-4);
  }

  .guide :deep(li) {
    margin-bottom: var(--space-1);
  }

  .guide :deep(strong) {
    font-weight: 600;
    color: var(--fg-1);
  }

  .guide :deep(a) {
    color: var(--primary);
  }

  .guide :deep(code) {
    padding: 1px 4px;
    font-family: var(--font-mono);
    font-size: 0.9em;
    color: var(--fg-1);
    overflow-wrap: anywhere;
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }

  .guide :deep(pre) {
    margin: 0 0 var(--space-5);
    padding: var(--space-4) var(--space-5);
    overflow-x: auto;
    font-size: var(--fs-xs);
    line-height: 1.7;
    background: var(--code-bg);
    border: var(--bw-hair) solid var(--code-border);
    border-left: var(--bw-accent) solid var(--primary);
    border-radius: var(--radius-md);
  }

  .guide :deep(pre code) {
    padding: 0;
    color: var(--code-fg);
    background: none;
  }

  .guide :deep(table) {
    width: 100%;
    margin: 0 0 var(--space-5);
    font-size: var(--fs-sm);
    border-collapse: collapse;
  }

  .guide :deep(th),
  .guide :deep(td) {
    padding: var(--space-2) var(--space-3);
    text-align: left;
    vertical-align: top;
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .guide :deep(td:first-child) {
    white-space: nowrap;
  }

  .guide :deep(th) {
    font-weight: 600;
    color: var(--fg-1);
  }
</style>
