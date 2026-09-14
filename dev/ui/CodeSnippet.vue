<script setup lang="ts">
  import { ref } from 'vue';

  defineProps<{ code: string }>();

  const copied = ref(false);

  async function copy(code: string): Promise<void> {
    await navigator.clipboard.writeText(code);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1200);
  }
</script>

<template>
  <div class="snippet">
    <pre class="snippet__code">{{ code }}</pre>

    <button
      type="button"
      class="snippet__copy"
      @click="copy(code)"
    >
      {{ copied ? 'Copied' : 'Copy' }}
    </button>
  </div>
</template>

<style scoped>
  .snippet {
    position: relative;
  }

  .snippet__code {
    margin: 0;
    padding: var(--space-4) var(--space-5);
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    line-height: 1.7;
    color: var(--code-fg);
    background: var(--code-bg);
    border: var(--bw-hair) solid var(--code-border);
    border-left: var(--bw-accent) solid var(--primary);
    border-radius: var(--radius-md);
  }

  .snippet__copy {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
    padding: 4px 8px;
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
    cursor: pointer;
    background: var(--card-bg);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-sm);
  }

  .snippet__copy:hover {
    color: var(--primary);
    border-color: var(--primary);
  }
</style>
