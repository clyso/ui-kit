<script setup lang="ts">
  import { ref } from 'vue';
  import { CAnchor, CText, CTitle, type AnchorItem } from '../../../src';

  // A sticky bar over the sections: `offset` is its height, so a section
  // lands under it, not behind it, and is lit when it reaches it.
  const body = ref<HTMLElement | null>(null);
  const BAR = 44;

  const items: AnchorItem[] = [
    { id: 'sticky-servers', title: 'Servers' },
    { id: 'sticky-drives', title: 'Drives' },
    { id: 'sticky-network', title: 'Network' },
    { id: 'sticky-power', title: 'Power' },
  ];

  const text =
    'Room 2 holds 24 servers on two power feeds; each has twelve 18 TB drives and two 25 Gb links to the spine.';
</script>

<template>
  <div class="anchor-sticky">
    <div
      ref="body"
      class="anchor-sticky__body"
    >
      <div
        class="anchor-sticky__bar"
        :style="{ height: `${BAR}px` }"
      >
        <CText
          tone="strong"
          strong
        >
          Frankfurt · room 2
        </CText>
      </div>
      <template
        v-for="item in items"
        :key="item.id"
      >
        <CTitle
          :id="item.id"
          class="anchor-sticky__title"
          :level="3"
          tabindex="-1"
        >
          {{ item.title }}
        </CTitle>
        <CText
          class="anchor-sticky__text"
          tag="p"
        >
          {{ text }}
        </CText>
        <CText
          class="anchor-sticky__text"
          tag="p"
        >
          {{ text }}
        </CText>
      </template>
    </div>

    <CAnchor
      class="anchor-sticky__anchor"
      :items="items"
      :container="body ?? undefined"
      :offset="BAR + 8"
      :hash="false"
    />
  </div>
</template>

<style scoped>
  .anchor-sticky {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 160px;
    gap: var(--space-6);
    width: 100%;
  }

  .anchor-sticky__body {
    position: relative;
    height: 300px;
    padding-right: var(--space-4);
    overflow-y: auto;
  }

  .anchor-sticky__bar {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    padding: 0 var(--space-3);
    background: var(--bg-elev);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .anchor-sticky__body .anchor-sticky__title {
    margin: var(--space-5) 0 var(--space-2);
    outline: none;
  }

  .anchor-sticky__body .anchor-sticky__text {
    margin-bottom: var(--space-3);
  }

  .anchor-sticky__anchor {
    align-self: start;
  }

  @media (max-width: 640px) {
    .anchor-sticky {
      grid-template-columns: minmax(0, 1fr);
    }

    .anchor-sticky__anchor {
      display: none;
    }
  }
</style>
