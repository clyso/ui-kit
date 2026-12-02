<script setup lang="ts">
  import { ref } from 'vue';
  import { CAnchor, CText, CTitle, type AnchorItem } from '../../../src';

  defineOptions({ inheritAttrs: false });

  const props = defineProps<{ items?: AnchorItem[] }>();
  const box = ref<HTMLElement | null>(null);
</script>

<template>
  <div class="anchor-scene">
    <!-- The box scrolls in place of the window, so the anchor follows it. -->
    <!-- A box that scrolls takes the focus, so the keyboard scrolls it. -->
    <div
      ref="box"
      class="anchor-scene__box"
      tabindex="0"
      role="region"
      aria-label="Report"
    >
      <section
        v-for="item in props.items"
        :id="item.id"
        :key="item.id"
        class="anchor-scene__section"
      >
        <CTitle
          :level="4"
          tag="h3"
          class="anchor-scene__title"
          >{{ item.title }}</CTitle
        >
        <CText tag="p">
          The {{ item.title.toLowerCase() }} of the Frankfurt cluster: what is
          set, who changed it last and when.
        </CText>
      </section>
    </div>
    <CAnchor
      v-bind="$attrs"
      :items="props.items ?? []"
      :container="box ?? undefined"
      :hash="false"
    />
  </div>
</template>

<style scoped>
  .anchor-scene {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 160px;
    gap: var(--space-5);
    width: min(560px, 100%);
  }

  .anchor-scene__box {
    height: 220px;
    overflow: auto;
  }

  .anchor-scene__section {
    min-height: 180px;
  }

  .anchor-scene__title {
    margin: 0 0 var(--space-2);
  }
</style>
