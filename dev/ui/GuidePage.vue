<script setup lang="ts">
  import { computed } from 'vue';
  import { CCodeBlock, CDataTable, CPageHeader } from '../../src';
  import { GUIDES } from '../guides';

  const props = defineProps<{ slug: string }>();

  const guide = computed(() => GUIDES.find((item) => item.slug === props.slug));
</script>

<template>
  <article
    v-if="guide"
    class="guide"
  >
    <CPageHeader
      class="guide__head"
      :title="guide.title"
    />

    <template
      v-for="(block, index) in guide.blocks"
      :key="index"
    >
      <!-- A text block is a diagram to read, not code to paste: no Copy
           over its lines. -->
      <CCodeBlock
        v-if="block.kind === 'code'"
        class="guide__code"
        :code="block.code"
        :language="block.language"
        :copyable="block.language !== 'text'"
      />
      <CDataTable
        v-else-if="block.kind === 'table'"
        class="guide__table"
        :columns="block.columns"
        :rows="block.rows"
        row-key="id"
        :label="guide.title"
        density="compact"
      >
        <!-- The guides are this repository's own markdown, never user input. -->
        <template
          v-for="column in block.columns"
          :key="column.key"
          #[`cell-${column.key}`]="{ row }"
        >
          <span
            class="guide__cell"
            v-html="row[column.key]"
          ></span>
        </template>
      </CDataTable>
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div
        v-else
        class="guide__prose"
        v-html="block.html"
      ></div>
    </template>
  </article>
</template>

<style scoped>
  .guide {
    max-width: 76ch;
    font-size: var(--fs-base);
    line-height: 1.65;
    color: var(--fg-2);
    overflow-wrap: break-word;
  }

  .guide__head {
    margin-bottom: var(--space-4);
  }

  .guide__code,
  .guide__table {
    margin: 0 0 var(--space-5);
  }

  .guide__cell :deep(code) {
    padding: 1px 4px;
    font-family: var(--font-mono);
    font-size: 0.9em;
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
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

  /* Inline code in the prose; blocks are CCodeBlock. */
  .guide :deep(code) {
    padding: 1px 4px;
    font-family: var(--font-mono);
    font-size: 0.9em;
    color: var(--fg-1);
    overflow-wrap: anywhere;
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }
</style>
