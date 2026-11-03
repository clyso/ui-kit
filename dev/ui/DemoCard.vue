<script setup lang="ts">
  import { ref } from 'vue';
  import { CCollapseTransition } from '../../src';
  import CodeSnippet from './CodeSnippet.vue';
  import DevText from './DevText.vue';

  const props = withDefaults(
    defineProps<{
      title: string;
      description?: string;
      code?: string;
      /** Show the code without waiting for the toggle. */
      openCode?: boolean;
      /** Line the items up at the top, for items of different heights. */
      alignTop?: boolean;
    }>(),
    {
      description: undefined,
      code: undefined,
      openCode: false,
      alignTop: false,
    },
  );

  const showCode = ref(props.openCode);
</script>

<template>
  <section class="card">
    <header class="card__head">
      <h3 class="card__title">{{ title }}</h3>

      <button
        v-if="code"
        type="button"
        class="card__toggle"
        :aria-expanded="showCode"
        @click="showCode = !showCode"
      >
        {{ showCode ? 'Hide code' : 'Code' }}
      </button>
    </header>

    <p
      v-if="description"
      class="card__desc"
    >
      <DevText :text="description" />
    </p>

    <div
      class="card__preview"
      :class="{ 'card__preview--top': alignTop }"
    >
      <slot></slot>
    </div>

    <CCollapseTransition
      v-if="code"
      :show="showCode"
      class="card__code"
    >
      <CodeSnippet :code="code" />
    </CCollapseTransition>

    <slot name="footer"></slot>
  </section>
</template>

<style scoped>
  .card {
    background: var(--card-bg);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .card__head {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    padding: var(--space-3) var(--space-5);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .card__title {
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-sm);
    font-weight: 600;
    letter-spacing: 0;
    color: var(--fg-1);
  }

  .card__toggle {
    padding: 4px 8px;
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
    cursor: pointer;
    background: transparent;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-sm);
  }

  .card__toggle:hover {
    color: var(--primary);
    border-color: var(--primary);
  }

  .card__desc {
    margin: 0;
    padding: var(--space-4) var(--space-5) 0;
    font-size: var(--fs-sm);
    line-height: 1.55;
    color: var(--fg-2);
  }

  .card__preview {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: flex-end;
    padding: var(--space-5);
  }

  .card__preview--top {
    align-items: flex-start;
  }

  .card__code {
    padding: 0 var(--space-5) var(--space-5);
  }
</style>
