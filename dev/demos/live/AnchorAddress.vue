<script setup lang="ts">
  import { ref } from 'vue';
  import { CAnchor, CText, CTitle, type AnchorItem } from '../../../src';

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
        <CTitle
          :id="item.id"
          class="anchor-address__title"
          :level="3"
          tabindex="-1"
        >
          {{ item.title }}
        </CTitle>
        <CText
          class="anchor-address__text"
          tag="p"
        >
          {{ text }}
        </CText>
        <CText
          class="anchor-address__text"
          tag="p"
        >
          {{ text }}
        </CText>
      </template>
    </div>

    <div class="anchor-address__side">
      <CAnchor
        :items="items"
        :container="body ?? undefined"
        hash
        @click="clicked"
      />
      <CText
        class="anchor-address__url"
        tag="p"
        size="sm"
        tone="muted"
        mono
      >
        {{ address }}
      </CText>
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
  }

  .anchor-address__body .anchor-address__title {
    margin: var(--space-5) 0 var(--space-2);
    outline: none;
  }

  .anchor-address__body .anchor-address__title:first-child {
    margin-top: 0;
  }

  .anchor-address__body .anchor-address__text {
    margin-bottom: var(--space-3);
  }

  .anchor-address__side {
    display: grid;
    align-self: start;
    gap: var(--space-3);
  }

  .anchor-address__url {
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    .anchor-address {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
