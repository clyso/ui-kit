<script setup lang="ts">
  import { ref } from 'vue';
  import { CAnchor, CText, CTitle, type AnchorItem } from '../../../src';

  const body = ref<HTMLElement | null>(null);

  const items: AnchorItem[] = [
    { id: 'anchor-summary', title: 'Summary' },
    {
      id: 'anchor-health',
      title: 'Health',
      children: [
        { id: 'anchor-placement', title: 'Placement groups' },
        { id: 'anchor-drives', title: 'Drives' },
      ],
    },
    { id: 'anchor-capacity', title: 'Capacity' },
    { id: 'anchor-next', title: 'What to do next' },
  ];

  const text =
    'Frankfurt runs Reef 18.2.7 on 48 servers in two rooms. Three managers answer, replication to Lisbon is 2.4 s behind, and four drives are past 80% of their rated writes.';
</script>

<template>
  <div class="anchor-report">
    <div
      ref="body"
      class="anchor-report__body"
    >
      <template
        v-for="item in items"
        :key="item.id"
      >
        <CTitle
          :id="item.id"
          class="anchor-report__title"
          :level="3"
          tabindex="-1"
        >
          {{ item.title }}
        </CTitle>
        <CText
          class="anchor-report__text"
          tag="p"
        >
          {{ text }}
        </CText>
        <CText
          class="anchor-report__text"
          tag="p"
        >
          {{ text }}
        </CText>
        <template
          v-for="child in item.children ?? []"
          :key="child.id"
        >
          <CTitle
            :id="child.id"
            class="anchor-report__title"
            :level="4"
            tabindex="-1"
          >
            {{ child.title }}
          </CTitle>
          <CText
            class="anchor-report__text"
            tag="p"
          >
            {{ text }}
          </CText>
        </template>
      </template>
    </div>

    <CAnchor
      class="anchor-report__anchor"
      :items="items"
      :container="body ?? undefined"
      :hash="false"
    />
  </div>
</template>

<style scoped>
  .anchor-report {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 180px;
    gap: var(--space-6);
    width: 100%;
  }

  .anchor-report__body {
    height: 320px;
    padding-right: var(--space-4);
    overflow-y: auto;
  }

  .anchor-report__body .anchor-report__title {
    margin: var(--space-5) 0 var(--space-2);
    outline: none;
  }

  .anchor-report__body .anchor-report__title:first-child {
    margin-top: 0;
  }

  .anchor-report__body .anchor-report__text {
    margin-bottom: var(--space-3);
  }

  .anchor-report__anchor {
    align-self: start;
  }

  @media (max-width: 640px) {
    .anchor-report {
      grid-template-columns: minmax(0, 1fr);
    }

    .anchor-report__anchor {
      display: none;
    }
  }
</style>
