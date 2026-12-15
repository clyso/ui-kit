<script setup lang="ts">
  import { computed } from 'vue';
  import { CAnchor, CCodeBlock, CDataTable, CPageHeader } from '../../src';
  import ConfigAsCode from '../demos/live/ConfigAsCode.vue';
  import IconSet from '../demos/live/IconSet.vue';
  import TypeText from '../demos/live/TypeText.vue';
  import TypeTitles from '../demos/live/TypeTitles.vue';
  import { CHANGELOG, localChangelog, localGuides } from '../guides';
  import { ui } from '../i18n';

  const props = defineProps<{ slug: string }>();

  // The samples a guide asks for with `<!-- live: name -->`.
  const LIVE = {
    'type-titles': TypeTitles,
    'type-text': TypeText,
    'config-as-code': ConfigAsCode,
  };

  const guide = computed(() =>
    props.slug === CHANGELOG
      ? localChangelog.value
      : localGuides.value.find((item) => item.slug === props.slug),
  );

  // The icons guide shows the set itself, as the CIcon page does: the
  // markdown in docs/ only points at it.
  const sections = computed(() =>
    props.slug === 'icons'
      ? [
          ...(guide.value?.sections ?? []),
          { id: 'the-set', title: ui.value.theSet },
        ]
      : (guide.value?.sections ?? []),
  );
</script>

<template>
  <article
    v-if="guide"
    class="guide-page"
  >
    <div class="guide">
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
        <component
          :is="LIVE[block.name as keyof typeof LIVE]"
          v-else-if="block.kind === 'live' && block.name in LIVE"
          class="guide__live"
        />
        <CDataTable
          v-else-if="block.kind === 'table'"
          class="guide__table"
          :columns="block.columns"
          :data="block.rows"
          row-key="id"
          :aria-label="guide.title"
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
          v-else-if="block.kind === 'html'"
          class="guide__prose"
          v-html="block.html"
        ></div>
      </template>

      <section
        v-if="slug === 'icons'"
        class="guide__set"
      >
        <h2
          id="the-set"
          tabindex="-1"
        >
          The set
        </h2>
        <IconSet />
      </section>
    </div>

    <aside
      v-if="sections.length"
      class="guide-page__aside"
    >
      <CAnchor
        :items="sections"
        :offset="24"
      />
    </aside>
  </article>
</template>

<style scoped>
  /* The guide and, beside it, the list of its sections, as on a
     component's page. */
  .guide-page {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--page-aside-w);
    gap: var(--space-8);
    align-items: start;
  }

  .guide-page__aside {
    position: sticky;
    top: var(--space-6);
    max-height: calc(100vh - var(--space-8));
    overflow-y: auto;
  }

  .guide :deep(h2[id]) {
    scroll-margin-top: var(--space-6);
    outline: none;
  }

  @media (max-width: 767px) {
    .guide :deep(h2[id]) {
      scroll-margin-top: calc(var(--header-h) + var(--space-4));
    }
  }

  @media (max-width: 1100px) {
    .guide-page {
      grid-template-columns: minmax(0, 1fr);
    }

    .guide-page__aside {
      display: none;
    }
  }

  /* A guide is read: CText lg's size. Its prose comes from markdown, so it
     takes the scale's tokens, not the components. */
  .guide {
    min-width: 0;
    font-size: var(--text-lg-size);
    line-height: 1.65;
    color: var(--fg-2);
    overflow-wrap: break-word;
  }

  .guide__head {
    margin-bottom: var(--space-4);
  }

  .guide__code,
  .guide__live,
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

  /* The guide's own headings: a sample's CTitle keeps its level's look. */
  .guide__prose :deep(h2),
  .guide__set h2 {
    margin: var(--space-8) 0 var(--space-3);
    font-size: var(--title-2-size);
    color: var(--title-fg);
  }

  /* The changelog's added, changed and fixed under each version. */
  .guide__prose :deep(h3) {
    margin: var(--space-5) 0 var(--space-2);
    font-size: var(--title-3-size);
    color: var(--title-fg);
  }

  .guide__prose :deep(p),
  .guide__prose :deep(ul),
  .guide__prose :deep(ol) {
    margin: 0 0 var(--space-4);
    font-size: inherit;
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
