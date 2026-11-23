<script setup lang="ts">
  import { ref } from 'vue';
  import { CAnchor, type AnchorItem } from '../../../src';

  // `hash`: a click puts the section in the address, so the place can be
  // shared; opened by that address, the page goes to it.
  const body = ref<HTMLElement | null>(null);
  const address = ref(window.location.pathname);

  const items: AnchorItem[] = [
    { id: 'address-quota', title: 'Quota' },
    { id: 'address-lifecycle', title: 'Lifecycle' },
    { id: 'address-replication', title: 'Replication' },
  ];

  const text =
    'photos-frankfurt holds 847 TiB of 1 PiB; objects older than a year move to the cold tier, and every write is copied to Lisbon.';

  // The address changes right after the click.
  function clicked(): void {
    setTimeout(() => {
      address.value = window.location.pathname + window.location.hash;
    });
  }
</script>

<template>
  <div class="anchor-address">
    <div
      ref="body"
      class="anchor-address__body"
    >
      <template
        v-for="item in items"
        :key="item.id"
      >
        <h3
          :id="item.id"
          tabindex="-1"
        >
          {{ item.title }}
        </h3>
        <p>{{ text }}</p>
        <p>{{ text }}</p>
      </template>
    </div>

    <div class="anchor-address__side">
      <CAnchor
        :items="items"
        :container="body ?? undefined"
        hash
        @click="clicked"
      />
      <p class="anchor-address__url">{{ address }}</p>
    </div>
  </div>
</template>

<style scoped>
  .anchor-address {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 200px;
    gap: var(--space-6);
    width: 100%;
  }

  .anchor-address__body {
    height: 260px;
    padding-right: var(--space-4);
    overflow-y: auto;
    font-size: var(--d-text-base);
    color: var(--fg-2);
  }

  .anchor-address__body h3 {
    margin: var(--space-5) 0 var(--space-2);
    color: var(--fg-1);
    outline: none;
  }

  .anchor-address__body h3:first-child {
    margin-top: 0;
  }

  .anchor-address__side {
    display: grid;
    align-self: start;
    gap: var(--space-3);
  }

  .anchor-address__url {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--fg-3);
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    .anchor-address {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
