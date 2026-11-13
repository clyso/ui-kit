<script setup lang="ts">
  import { ref } from 'vue';
  import { CAnchor, type AnchorItem } from '../../../src';

  defineOptions({ inheritAttrs: false });

  const props = defineProps<{ items?: AnchorItem[] }>();
  const box = ref<HTMLElement | null>(null);
</script>

<template>
  <div class="anchor-scene">
    <!-- The box scrolls in place of the window, so the anchor follows it. -->
    <div
      ref="box"
      class="anchor-scene__box"
    >
      <section
        v-for="item in props.items"
        :id="item.id"
        :key="item.id"
        class="anchor-scene__section"
      >
        <h3>{{ item.title }}</h3>
        <p>
          The {{ item.title.toLowerCase() }} of the Frankfurt cluster: what is
          set, who changed it last and when.
        </p>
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

  .anchor-scene__section h3 {
    margin: 0 0 var(--space-2);
    font-size: var(--fs-h5);
  }

  .anchor-scene__section p {
    margin: 0;
    color: var(--fg-2);
  }
</style>
